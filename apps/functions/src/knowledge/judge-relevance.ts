/**
 * Whether the base answers a question (RET-15, DEC-344), without any model call: the cutoffs of the retrieval are
 * relative to the best score, so that a question off the subject still finds its least distant nodes. The chat doesn't
 * read this judgement: its model has its own (CHAT-12).
 */
import type { RetrievedKnowledge } from '@mva/shared';
import type { StoredNode } from '../firestore/nodes.js';
import { bareName, hasPhrase, normalize } from './facet-words.js';

export type Relevance = { level: 'strong' | 'weak' | 'none'; reason: string };

// Measured on 2026-12-17 on 180 questions of readers and 40 off the subject (`relevance_bench.py` of the corpus):
// below these two scores together, only questions off the subject remain.
const MIN_NODE_SCORE = 0.15;
const MIN_CHAPTER_SCORE = 0.025;
// A quarter of the questions of readers are below: the base holds something, perhaps not the answer.
const STRONG_SCORE = 0.3;
const MIN_WORD_LENGTH = 3;

export function judgeRelevance(
  question: string,
  candidates: Pick<StoredNode, 'type' | 'name' | 'tags'>[],
  nodeScore: number,
  chapterScore: number,
): Relevance {
  const scores = `best node ${nodeScore.toFixed(3)}, best chapter ${chapterScore.toFixed(3)}`;
  if (Math.max(nodeScore, chapterScore) >= STRONG_SCORE) return { level: 'strong', reason: scores };
  if (nodeScore >= MIN_NODE_SCORE || chapterScore >= MIN_CHAPTER_SCORE)
    return { level: 'weak', reason: scores };
  const word = namedWord(question, candidates);
  return word
    ? { level: 'weak', reason: `${scores}, but the question names « ${word} »` }
    : { level: 'none', reason: `${scores}, and the question names nothing of the base` };
}

/** The first name or keyword of a candidate that the question says; a testimony is named by its author, not a subject. */
function namedWord(
  question: string,
  candidates: Pick<StoredNode, 'type' | 'name' | 'tags'>[],
): string | undefined {
  const text = normalize(question);
  return candidates
    .flatMap(node =>
      node.type === 'testimonial'
        ? []
        : [bareName(node.name), ...node.tags.map(tag => normalize(tag))],
    )
    .find(word => word.length >= MIN_WORD_LENGTH && hasPhrase(text, word));
}

/** RET-15: the knowledge of a retrieval, without its lists when the base doesn't answer the question. */
export function relevantKnowledge(retrieval: {
  knowledge: RetrievedKnowledge;
  relevance: Relevance;
}): RetrievedKnowledge {
  if (retrieval.relevance.level !== 'none') return retrieval.knowledge;
  return {
    ...retrieval.knowledge,
    anchorNodes: [],
    situation: null,
    traversedEdges: [],
    communitySummaries: [],
    rerankedChapters: [],
  };
}
