/**
 * The embeddings of Vertex AI: one text becomes one vector of 768 dimensions (LLM-05).
 */
import { GoogleGenAI } from '@google/genai';
import { settings } from '../settings.js';

export const EMBEDDING_DIMENSIONS = 768;

export type EmbeddingTask = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

let client: GoogleGenAI | undefined;

export async function embedText(text: string, task: EmbeddingTask): Promise<number[]> {
  client ??= new GoogleGenAI({
    vertexai: true,
    project: settings.project,
    location: settings.vertexAiLocation,
  });
  const result = await client.models.embedContent({
    model: settings.embeddingModel,
    contents: text,
    config: {
      taskType: task,
      outputDimensionality: EMBEDDING_DIMENSIONS,
      httpOptions: { timeout: 10_000 },
    },
  });
  const values = result.embeddings?.[0]?.values;
  if (values?.length !== EMBEDDING_DIMENSIONS)
    throw new Error('The embedding model answered no vector.');
  return values;
}
