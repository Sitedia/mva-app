/**
 * The query inspect-knowledge (INSPECT-01, DEC-238): the raw knowledge that the retrieval finds for a question, as the
 * chat reads it (the same parameters), for the administrator only: a session whose verified address is one of
 * `ADMINISTRATOR_EMAILS`. No model is called, and nothing is journaled or counted.
 */
import {
  ERROR_CODES,
  inspectKnowledgeInput,
  ProblemError,
  type InspectKnowledgeInput,
} from '@mva/shared';
import type { Caller } from '../http/operation.js';
import { retrieveKnowledge, type Retrieval } from '../knowledge/retrieve-knowledge.js';
import { identifyReader } from '../readers/identify-reader.js';
import { isAdministrator } from '../readers/is-administrator.js';

export const inputSchema = inspectKnowledgeInput;

export async function execute(input: InspectKnowledgeInput, caller: Caller): Promise<Retrieval> {
  if (!caller.readerSession) throw new ProblemError(ERROR_CODES.FORBIDDEN);
  const reader = await identifyReader(caller, new Date());
  if (!reader.account?.emailVerified || !isAdministrator(reader.account.email))
    throw new ProblemError(ERROR_CODES.FORBIDDEN);
  return retrieveKnowledge({
    queryText: input.queryText,
    topK: 10,
    maxReferences: 20,
    nodeCutoffRatio: 0.2,
    chapterCutoffRatio: 0.3,
  });
}
