/**
 * The command ingest-graph: embeds one node of the corpus, then replaces it with its edges (ING-01 to ING-06).
 */
import { ingestGraphInput, type IngestGraphAnswer, type IngestGraphInput } from '@mva/shared';
import { embedText } from '../clients/vertex-embedding.js';
import { appendEvent } from '../firestore/events.js';
import { writeNode } from '../firestore/nodes.js';
import type { Caller } from '../http/operation.js';
import { settings } from '../settings.js';

export const inputSchema = ingestGraphInput;

export async function execute(input: IngestGraphInput, caller: Caller): Promise<IngestGraphAnswer> {
  // ING-04: the embedding is computed before the write, outside any transaction.
  const text = [input.name, input.tags.join(', '), input.description, input.questions.join('\n')]
    .filter(part => part !== '')
    .join('\n');
  const embedding = await embedText(text, 'RETRIEVAL_DOCUMENT');
  await writeNode(
    {
      code: input.code,
      type: input.type,
      name: input.name,
      description: input.description,
      tags: input.tags,
      properties: input.properties,
      questions: input.questions,
      excluded: input.excluded,
      sources: input.sources,
      url: input.url ?? null,
      edges: input.edges,
      edgeTargets: [...new Set(input.edges.map(edge => edge.target))],
      embeddingModel: settings.embeddingModel,
    },
    embedding,
  );
  const { chunks, ...node } = input;
  await appendEvent({
    type: 'KnowledgeIngestedEvent',
    actor: caller.actor,
    origin: null,
    payload: node,
  });
  return {
    code: input.code,
    type: input.type,
    edgesPersistedCount: input.edges.length,
    chunksRegisteredCount: 0,
  };
}
