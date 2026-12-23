/**
 * Reads and writes of the collection `nodes`: the knowledge graph, with the embedding of each node.
 */
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import type { IngestGraphInput, PropertyValue } from '@mva/shared';

export type StoredNode = {
  code: string;
  type: string;
  name: string;
  description: string;
  tags: string[];
  properties: Record<string, PropertyValue>;
  questions: string[];
  excluded: string[];
  // ING-08: the sources of the facts, and the page of a testimony.
  sources: string[];
  url: string | null;
  edges: IngestGraphInput['edges'];
  edgeTargets: string[];
  embeddingModel: string;
};

const NODE_FIELDS = [
  'code',
  'type',
  'name',
  'description',
  'tags',
  'properties',
  'questions',
  'excluded',
  'sources',
  'url',
  'edges',
  'edgeTargets',
  'embeddingModel',
];

// The limit of `array-contains-any` in Firestore.
const MAX_CONTAINS_VALUES = 30;

function nodes() {
  return getFirestore().collection('nodes');
}

export async function writeNode(node: StoredNode, embedding: number[]): Promise<void> {
  await nodes()
    .doc(node.code)
    .set({ ...node, embedding: FieldValue.vector(embedding), ingestedAt: new Date() });
}

/** Deletes the nodes, and answers the codes that existed. */
export async function deleteNodes(codes: string[]): Promise<string[]> {
  return getFirestore().runTransaction(async transaction => {
    const references = codes.map(code => nodes().doc(code));
    const snapshots = await transaction.getAll(...references);
    const existing = snapshots.filter(snapshot => snapshot.exists);
    for (const snapshot of existing) transaction.delete(snapshot.ref);
    return existing.map(snapshot => snapshot.id);
  });
}

export async function findNearestNodes(vector: number[], limit: number): Promise<StoredNode[]> {
  const snapshot = await nodes()
    .findNearest({
      vectorField: 'embedding',
      queryVector: FieldValue.vector(vector),
      limit,
      distanceMeasure: 'COSINE',
    })
    .get();
  return snapshot.docs.map(document => toStoredNode(document.data()));
}

export async function readNodes(codes: string[]): Promise<StoredNode[]> {
  if (codes.length === 0) return [];
  const references = codes.map(code => nodes().doc(code));
  const snapshots = await getFirestore().getAll(...references, { fieldMask: NODE_FIELDS });
  return snapshots
    .filter(snapshot => snapshot.exists)
    .map(snapshot => toStoredNode(snapshot.data() ?? {}));
}

/** The nodes that have an edge to one of these codes (the inbound edges of RET-04). */
export async function readNodesTargeting(codes: string[]): Promise<StoredNode[]> {
  if (codes.length === 0) return [];
  const snapshot = await nodes()
    .where('edgeTargets', 'array-contains-any', codes.slice(0, MAX_CONTAINS_VALUES))
    .select(...NODE_FIELDS)
    .get();
  return snapshot.docs.map(document => toStoredNode(document.data()));
}

// The embedding is left out: no answer holds a vector (RET-09).
function toStoredNode(data: Record<string, unknown>): StoredNode {
  return {
    code: String(data['code']),
    type: String(data['type']),
    name: String(data['name']),
    description: String(data['description'] ?? ''),
    tags: (data['tags'] ?? []) as string[],
    properties: (data['properties'] ?? {}) as Record<string, PropertyValue>,
    questions: (data['questions'] ?? []) as string[],
    excluded: (data['excluded'] ?? []) as string[],
    sources: (data['sources'] ?? []) as string[],
    url: (data['url'] ?? null) as string | null,
    edges: (data['edges'] ?? []) as StoredNode['edges'],
    edgeTargets: (data['edgeTargets'] ?? []) as string[],
    embeddingModel: String(data['embeddingModel'] ?? ''),
  };
}
