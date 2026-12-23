/**
 * The anchor nodes of a question: its nearest nodes, reranked, without the nodes that exclude it, above the cutoff
 * (RET-01 to RET-03, RET-13).
 */
import { embedText } from '../clients/vertex-embedding.js';
import { rankRecords } from '../clients/vertex-ranking.js';
import { findNearestNodes, type StoredNode } from '../firestore/nodes.js';
import { settings } from '../settings.js';

export type Anchor = {
  node: StoredNode;
  score: number;
};

const CANDIDATE_COUNT = 30;

export async function findAnchors(
  queryText: string,
  topK: number,
  cutoffRatio: number,
): Promise<{
  anchors: Anchor[];
  // The candidates scored and kept by their exclusions (RET-03, RET-13), best first: their inbound edges (RET-14).
  candidates: Anchor[];
  candidateCount: number;
  embeddingMilliseconds: number;
}> {
  const embeddingStart = Date.now();
  const vector = await embedText(queryText, 'RETRIEVAL_QUERY');
  const embeddingMilliseconds = Date.now() - embeddingStart;
  const nearest = await findNearestNodes(vector, CANDIDATE_COUNT);
  // LLM-10: a vector of another model is not comparable to the question.
  const candidates = nearest.filter(node => node.embeddingModel === settings.embeddingModel);
  // The two rankings are independent: run together, the question waits for one call instead of two (DEC-254).
  const [scores, exclusionScores] = await Promise.all([
    rankRecords(
      queryText,
      candidates.map(node => ({
        id: node.code,
        title: node.name,
        content: node.description || node.name,
      })),
    ),
    scoreExclusions(queryText, candidates),
  ]);
  const ranked = candidates
    .map(node => ({ node, score: scores.get(node.code) ?? 0 }))
    .filter(anchor => (exclusionScores.get(anchor.node.code) ?? 0) <= anchor.score)
    .toSorted((first, second) => second.score - first.score);
  const best = ranked[0]?.score ?? 0;
  const anchors =
    best > 0 ? ranked.filter(anchor => anchor.score >= best * cutoffRatio).slice(0, topK) : [];
  return { anchors, candidates: ranked, candidateCount: candidates.length, embeddingMilliseconds };
}

/**
 * RET-13: the best score of the question against what each node excludes, by code. The ranking model doesn't
 * understand a negation, so the exclusions are scored apart from the description, never inside it.
 */
async function scoreExclusions(
  queryText: string,
  candidates: StoredNode[],
): Promise<Map<string, number>> {
  const records = candidates.flatMap(node =>
    node.excluded.map((text, index) => ({ id: `${node.code}#${index}`, title: '', content: text })),
  );
  const scores = await rankRecords(queryText, records);
  const best = new Map<string, number>();
  for (const [id, score] of scores) {
    const code = id.slice(0, id.lastIndexOf('#'));
    best.set(code, Math.max(best.get(code) ?? 0, score));
  }
  return best;
}
