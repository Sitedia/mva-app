/**
 * Fake clients of Vertex AI and of the media bucket. The embedding is a bag of words, and the ranking scores the
 * share of the words of the query found in a record, so that the tests know which nodes and chapters come first.
 */
import { createHash } from 'node:crypto';
import type { GenerationRequest, GenerationResult } from '../src/clients/gemini.js';
import type { RankRecord } from '../src/clients/vertex-ranking.js';

export const EMBEDDING_DIMENSIONS = 768;

export const state = {
  // The digests of the objects of the media bucket, by object name (`<name>.webp`, `photos/…`).
  storedObjectDigests: new Map<string, string>(),
  generationRequests: [] as GenerationRequest[],
  nextGeneration: undefined as GenerationResult | undefined,
  // CHAT-36: answers of the chat model given in turn, before nextGeneration.
  generations: [] as GenerationResult[],
};

export function reset(): void {
  state.storedObjectDigests.clear();
  state.generationRequests = [];
  state.nextGeneration = undefined;
  state.generations = [];
}

export function words(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .split(/[^a-z0-9]+/)
    .filter(word => word.length > 3);
}

export async function embedText(text: string): Promise<number[]> {
  const vector = Array.from({ length: EMBEDDING_DIMENSIONS }, () => 0);
  for (const word of words(text)) {
    const index = createHash('sha256').update(word).digest().readUInt16BE(0) % EMBEDDING_DIMENSIONS;
    vector[index] = (vector[index] ?? 0) + 1;
  }
  // A text without a word still needs a vector that cosine distance accepts.
  vector[0] = (vector[0] ?? 0) + 0.01;
  return vector;
}

export async function rankRecords(
  query: string,
  records: RankRecord[],
): Promise<Map<string, number>> {
  const queryWords = new Set(words(query));
  return new Map(
    records.map(record => {
      const recordWords = new Set(words(`${record.title} ${record.content}`));
      const found = [...queryWords].filter(word => recordWords.has(word)).length;
      return [record.id, queryWords.size === 0 ? 0 : found / queryWords.size];
    }),
  );
}

export async function generateJson(request: GenerationRequest): Promise<GenerationResult> {
  state.generationRequests.push(request);
  return (
    state.generations.shift() ??
    state.nextGeneration ?? {
      text: JSON.stringify({
        title: 'Une question ?',
        answer: 'Une réponse.',
        usedCodes: [],
        productCodes: [],
      }),
    }
  );
}

export async function readObjectDigest(objectName: string): Promise<string | undefined> {
  return state.storedObjectDigests.get(objectName);
}

export async function signObjectUpload(
  objectName: string,
  digest: string,
  expiresAt: Date,
): Promise<string> {
  return `https://storage.example/${objectName}?digest=${digest}&expires=${expiresAt.getTime()}`;
}
