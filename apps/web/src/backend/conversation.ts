/**
 * The operations of the conversation for a reader (BFF-02): `ask-question` and
 * `get-reader-quota`. A refusal of a quota is an outcome that the page explains (LIST-05, CHAT-22).
 */
import 'server-only';
import {
  askQuestionAnswer,
  readerQuotaAnswer,
  type AskQuestionAnswer,
  type AskQuestionInput,
  type ReaderQuotaAnswer,
} from '@mva/shared';
import { z } from 'zod';
import { callForReader, type Caller, type Outcome } from './call-site';

export function askQuestion(
  input: AskQuestionInput,
  caller: Caller,
): Promise<Outcome<AskQuestionAnswer>> {
  return callForReader('/commands/ask-question', input, caller, askQuestionAnswer);
}

/** INSPECT-01, DEC-238: the raw knowledge of a question, for the administrator; the backend checks the session. */
export function inspectKnowledge(
  queryText: string,
  caller: Caller,
): Promise<Outcome<RawKnowledge>> {
  return callForReader('/queries/inspect-knowledge', { queryText }, caller, rawKnowledge);
}

const anchorScore = z.object({ code: z.string(), score: z.number() });
const anchorNode = z.looseObject({ code: z.string(), type: z.string(), name: z.string() });
const traversedEdge = z.looseObject({
  sourceCode: z.string(),
  relation: z.string(),
  targetCode: z.string(),
  description: z.string().default(''),
});
const communitySummary = z.looseObject({ id: z.string(), name: z.string() });
const rerankedChapter = z.looseObject({
  document: z.string(),
  chapter: z.string(),
  content: z.string(),
});
const retrievedKnowledge = z.looseObject({
  anchorNodes: z.array(anchorNode),
  traversedEdges: z.array(traversedEdge),
  communitySummaries: z.array(communitySummary),
  rerankedChapters: z.array(rerankedChapter),
});
const rawKnowledge = z.object({
  anchorScores: z.array(anchorScore),
  knowledge: retrievedKnowledge,
});
export type RawKnowledge = z.infer<typeof rawKnowledge>;

export function getReaderQuota(caller: Caller): Promise<Outcome<ReaderQuotaAnswer>> {
  return callForReader('/queries/get-reader-quota', {}, caller, readerQuotaAnswer);
}
