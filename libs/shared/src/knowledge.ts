/**
 * The contract of the knowledge: the commands ingest-graph, delete-knowledge, and ingest-communities that the
 * corpus sends, the retrieval of a question, and the MCP tool list-communities (knowledge specification).
 */
import { z } from 'zod';
import { kebabCode } from './codes';
import type { SituationSheet } from './facets';

const propertyValue = z.union([
  z.string().max(2000),
  z.number(),
  z.boolean(),
  z.array(z.string().max(2000)).max(100),
]);

const edge = z.strictObject({
  relation: z.string().min(1).max(64),
  target: kebabCode,
  description: z.string().max(1000),
});

/** ING-02. `chunks` is accepted and ignored: the chapters come from the articles (RET-08). */
export const ingestGraphInput = z.strictObject({
  code: kebabCode,
  type: z.string().min(2).max(255),
  name: z.string().min(2).max(255),
  description: z.string().max(20_000),
  tags: z.array(z.string().max(300)).max(50),
  edges: z.array(edge).max(100),
  chunks: z.array(z.unknown()).max(1000).default([]),
  properties: z.record(z.string().max(64), propertyValue).default({}),
  questions: z.array(z.string().max(300)).max(5).default([]),
  // ING-07: what the node doesn't cover, never embedded.
  excluded: z.array(z.string().max(300)).max(20).default([]),
  // ING-08: where the facts of the node come from, and the page of a testimony; never embedded, so never ranked.
  sources: z.array(z.string().max(2000)).max(100).default([]),
  url: z
    .url({ protocol: /^https?$/ })
    .max(2000)
    .optional(),
});
export type IngestGraphInput = z.infer<typeof ingestGraphInput>;

export type IngestGraphAnswer = {
  code: string;
  type: string;
  edgesPersistedCount: number;
  chunksRegisteredCount: number;
};

export const deleteKnowledgeInput = z.strictObject({
  codes: z.array(kebabCode).min(1).max(100),
});
export type DeleteKnowledgeInput = z.infer<typeof deleteKnowledgeInput>;

const finding = z.strictObject({
  summary: z.string().max(2000),
  explanation: z.string().max(5000),
  nodeCodes: z.array(kebabCode).max(200),
});

export const communityReport = z.strictObject({
  id: kebabCode,
  level: z.number().int().min(0).max(10),
  parentId: kebabCode.nullable(),
  title: z.string().min(1).max(300),
  summary: z.string().max(5000),
  rating: z.number().min(0).max(10),
  ratingExplanation: z.string().max(2000),
  nodeCodes: z.array(kebabCode).max(2000),
  findings: z.array(finding).max(30),
});
export type CommunityReport = z.infer<typeof communityReport>;

export const ingestCommunitiesInput = z.strictObject({
  communities: z.array(communityReport).max(1000),
});
export type IngestCommunitiesInput = z.infer<typeof ingestCommunitiesInput>;

/** Section 4.1 of the knowledge specification. */
export const retrieveInput = z.strictObject({
  queryText: z.string().trim().min(3).max(2000),
  topK: z.number().int().min(1).max(20).default(5),
  maxReferences: z.number().int().min(1).max(20).default(10),
  nodeCutoffRatio: z.number().min(0).max(1).default(0.2),
  chapterCutoffRatio: z.number().min(0).max(1).default(0.3),
});
export type RetrieveInput = z.infer<typeof retrieveInput>;

/** INSPECT-01, DEC-238: the raw knowledge of a question, for the administrator (« Données brutes »). */
export const inspectKnowledgeInput = z.strictObject({
  queryText: z.string().trim().min(3).max(2000),
});
export type InspectKnowledgeInput = z.infer<typeof inspectKnowledgeInput>;

export type PropertyValue = z.infer<typeof propertyValue>;

export type AnchorNode = {
  code: string;
  type: string;
  name: string;
  description: string;
  properties: Record<string, PropertyValue>;
};

export type TraversedEdge = {
  sourceCode: string;
  relation: string;
  targetCode: string;
  description: string;
  sourceName?: string;
  targetName?: string;
};

export type CommunitySummary = {
  id: string;
  name: string;
  summary: string;
  rating: number;
  findings: { summary: string }[];
};

export type RerankedChapter = {
  document: string;
  chunk: string;
  chapter: string;
  content: string;
};

export type RetrievedKnowledge = {
  anchorNodes: AnchorNode[];
  /** FAC-03, DEC-290: the sheet of situation of the question, or null when no index of the facets was ingested. */
  situation: SituationSheet | null;
  traversedEdges: TraversedEdge[];
  communitySummaries: CommunitySummary[];
  rerankedChapters: RerankedChapter[];
  cutoffs: {
    nodeCutoffRatio: number;
    chapterCutoffRatio: number;
    droppedChapterCount: number;
    droppedEdgeCount: number;
  };
};

export const listCommunitiesInput = z.strictObject({
  level: z.number().int().min(0).max(10).default(0),
  minRating: z.number().min(0).max(10).optional(),
  limit: z.number().int().min(1).max(100).default(50),
});
export type ListCommunitiesInput = z.infer<typeof listCommunitiesInput>;
