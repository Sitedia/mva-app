'use server';
/**
 * The Server Action of a conversation (CONV-01, DEC-231; without an article, CONV-07): send a message of the reader
 * to `ask-question` with the article, if any, and the ids of the earlier turns, then answer the message rendered on the server
 * (its text, its kits and products, its panel « Sécurité »), so that the page shows it under the earlier ones; or tell
 * the refusal, with the message kept. The message is validated before use and never logged. TRANS-07, DEC-299: the
 * answer is written in the language of the page, read from the request like every text of the page.
 */
import type { ReactNode } from 'react';
import { askQuestionInput } from '@mva/shared';
import { readCaller } from '@/backend/caller';
import type { Refusal } from '@/backend/call-site';
import { askQuestion } from '@/backend/conversation';
import { readShops } from '@/backend/shops';
import { ConversationAnswer } from '@/components/chat/conversation-answer';
import { refusalText, shouldInviteSignIn } from '@/conversation/refusal-text';
import type { Messages } from '@/messages/fr';
import { messagesOf } from '@/messages/all';
import { requestLanguage } from '@/messages/request';

export type ConversationResult =
  | {
      kind: 'answer';
      question: string;
      answerId: string;
      answer: ReactNode;
      /** CONV-08: the question that closes the answer, and the replies proposed under it; empty without one. */
      nextQuestion: string;
      replies: string[];
      /** ANA-11: the number of the kits and products that the answer puts forward, for PostHog. */
      tiles: number;
    }
  | { kind: 'refusal'; question: string; code: string; text: string; signIn: boolean };

export async function askInArticle(form: FormData): Promise<ConversationResult> {
  const question = String(form.get('question') ?? '');
  const language = await requestLanguage();
  const messages = messagesOf(language);
  const input = askQuestionInput.safeParse({
    question,
    // CONV-07: the conversation of « Créer mon aménagement » has no article.
    articleCode: form.get('articleCode') ?? undefined,
    conversation: form.getAll('conversation'),
    // CHAT-08, DEC-259: asked again with the lighter model after a refusal for the quota of the model.
    ...(form.get('lighterModel') === '1' && { lighterModel: true }),
    ...(language !== 'fr' && { language }),
  });
  if (!input.success) {
    const refusal = { code: 'VALIDATION_FAILED', resetAt: null, signedInQuota: null };
    return refusalOf(question, refusal, messages);
  }
  const outcome = await askQuestion(input.data, await readCaller());
  if (!outcome.ok) return refusalOf(question, outcome.refusal, messages);
  const shops = await readShops();
  return {
    kind: 'answer',
    question,
    answerId: outcome.value.answerId,
    answer: <ConversationAnswer answer={outcome.value} shops={shops} asked={question} />,
    nextQuestion: outcome.value.nextQuestion,
    replies: outcome.value.replies,
    tiles: outcome.value.products.length + outcome.value.selections.length,
  };
}

function refusalOf(question: string, refusal: Refusal, messages: Messages): ConversationResult {
  return {
    kind: 'refusal',
    question,
    code: refusal.code,
    text: refusalText(refusal, messages.refusals),
    signIn: shouldInviteSignIn(refusal),
  };
}
