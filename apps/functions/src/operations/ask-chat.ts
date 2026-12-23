/**
 * The tool ask-chat of the administrator (MCPA-17): the chat of the site run on one question, for the compliance bench
 * of the corpus. Same retrieval, answer, and deterministic checks as ask-question, without a reader: it counts in
 * the daily ceiling only, appends no question event, and stores no answer. A refused answer is traced (CONF-08).
 */
import { askChatInput, type AskChatAnswer, type AskChatInput } from '@mva/shared';
import { retrieveForChat } from '../knowledge/retrieve-for-chat.js';
import { useChatCeiling } from '../readers/use-quota.js';
import { composeAnswer, readAnswerSelections } from './ask-question.js';

export const inputSchema = askChatInput;

const TOP_K = 10;
const MAX_REFERENCES = 20;

export async function execute(input: AskChatInput): Promise<AskChatAnswer> {
  const now = new Date();
  await useChatCeiling(now);
  const retrieval = await retrieveForChat({
    queryText: input.question,
    topK: TOP_K,
    maxReferences: MAX_REFERENCES,
    nodeCutoffRatio: 0.2,
    chapterCutoffRatio: 0.3,
  });
  // CHAT-35: the same lists as under an answer of the site, so that the bench checks the same text.
  const selections = await readAnswerSelections(retrieval.anchorScores.map(anchor => anchor.code));
  const answered = await composeAnswer(input.question, retrieval, 'ADMIN', now, selections);
  if ('refused' in answered) throw answered.refused;
  const { rulesFingerprint: _fingerprint, ...compliance } = answered.compliance;
  return {
    answer: answered.answer,
    followUps: answered.followUps,
    legalNotice: answered.legalNotice,
    warnings: answered.warnings,
    compliance,
  };
}
