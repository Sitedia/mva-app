/**
 * The retrieval of the knowledge of a question, shared by the chat, the search, and the MCP tool retrieve
 * (knowledge specification, section 4). It calls no Gemini model and writes nothing (RET-07). With the index of the
 * facets, it adds the sheet of situation of the question, read in its words (FAC-03, DEC-290).
 */
import { logger } from 'firebase-functions';
import type { RetrievedKnowledge, RetrieveInput } from '@mva/shared';
import { collectCommunities } from './collect-communities.js';
import { collectEdges } from './collect-edges.js';
import { readFacetIndex } from '../firestore/facets.js';
import { buildSheet } from './facet-sheet.js';
import { findAnchors } from './find-anchors.js';
import { judgeRelevance, type Relevance } from './judge-relevance.js';
import { rerankChapters } from './rerank-chapters.js';

export type Retrieval = {
  knowledge: RetrievedKnowledge;
  // The scores stay out of the knowledge: only the event of a question keeps them (EVT-07).
  anchorScores: { code: string; score: number }[];
  chapterScores: number[];
  // ING-08, CHAT-38: the sources of each anchor, in the order of the anchors; the prompt of the chat doesn't hold them.
  anchorSources: { sources: string[]; url: string | null }[];
  relevance: Relevance;
};

export async function retrieveKnowledge(input: RetrieveInput): Promise<Retrieval> {
  const start = Date.now();
  const { anchors, candidates, candidateCount, embeddingMilliseconds } = await findAnchors(
    input.queryText,
    input.topK,
    input.nodeCutoffRatio,
  );
  const anchorNodes = anchors.map(anchor => anchor.node);
  const anchorCodes = anchorNodes.map(node => node.code);
  const candidateScores = new Map(
    candidates.map(candidate => [candidate.node.code, candidate.score]),
  );
  const [{ edges, droppedEdgeCount }, communities, reranked, facetIndex] = await Promise.all([
    collectEdges(anchorNodes, candidateScores),
    collectCommunities(anchorCodes),
    rerankChapters(input.queryText, anchorCodes, input.maxReferences, input.chapterCutoffRatio),
    readFacetIndex(),
  ]);
  const relevance = judgeRelevance(
    input.queryText,
    candidates.map(candidate => candidate.node),
    anchors[0]?.score ?? 0,
    reranked.scores[0] ?? 0,
  );
  // LOGK-01, LOGK-02: numbers only.
  logger.info('Knowledge retrieved', {
    embeddingMilliseconds,
    candidateCount,
    anchorCount: anchors.length,
    edgeCount: edges.length,
    droppedEdgeCount,
    communityCount: communities.length,
    chapterCount: reranked.chapters.length,
    droppedChapterCount: reranked.droppedChapterCount,
    relevance: relevance.level,
    durationMilliseconds: Date.now() - start,
  });
  return {
    knowledge: {
      anchorNodes: anchorNodes.map(node => ({
        code: node.code,
        type: node.type,
        name: node.name,
        description: node.description,
        properties: node.properties,
      })),
      situation: facetIndex ? buildSheet(facetIndex, input.queryText, anchorCodes) : null,
      traversedEdges: edges,
      communitySummaries: communities,
      rerankedChapters: reranked.chapters,
      cutoffs: {
        nodeCutoffRatio: input.nodeCutoffRatio,
        chapterCutoffRatio: input.chapterCutoffRatio,
        droppedChapterCount: reranked.droppedChapterCount,
        droppedEdgeCount,
      },
    },
    anchorScores: anchors.map(anchor => ({ code: anchor.node.code, score: anchor.score })),
    chapterScores: reranked.scores,
    anchorSources: anchorNodes.map(node => ({ sources: node.sources, url: node.url })),
    relevance,
  };
}
