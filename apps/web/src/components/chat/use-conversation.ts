'use client';
/**
 * The state of a conversation with Léo (CONV-01 to CONV-08), shared by the window of Léo (LeoProvider, DEC-333) and by
 * the thread in a page (ChatThread): the turns, the question that waits for its answer, the refusal, the draft of the
 * field, and the sending. It lives in the memory of the page only: a reload starts a new conversation. Each question,
 * answer, refusal, and chip is told to PostHog when it runs, without the text of the reader (ANA-11).
 */
import { unstable_isUnrecognizedActionError as isActionOfOlderVersion } from 'next/navigation';
import { useRef, useState, type ReactNode } from 'react';
import { ERROR_CODES, MAX_CONVERSATION_TURNS } from '@mva/shared';
import { capturePostHogEvent } from '@/analytics/posthog';
import { askInArticle, type ConversationResult } from '@/chat/conversation-actions';
import { wasQuestionKept } from '@/conversation/unsent-question';
import { storageOf } from '@/measure/send';
import { useMessages } from '@/messages/messages-provider';

/**
 * ANA-11: how a question was asked: typed in the field, prepared by the page, a tap on a chip or a reply, or sent again
 * after the page was loaded again (CONV-13).
 */
export type QuestionSource =
  'typed' | 'prepared' | 'opener_chip' | 'closing_chip' | 'chapter_chip' | 'notion' | 'resent';

export type Turn = {
  question: string;
  answerId: string;
  answer: ReactNode;
  nextQuestion: string;
  replies: string[];
};
export type ConversationRefusal = Extract<ConversationResult, { kind: 'refusal' }>;

/** CHAT-08, DEC-259: the refusal of the model for its quota, after which the question goes to the lighter model. */
const QUOTA_REFUSAL = ERROR_CODES.CONVERSATION_MODEL_QUOTA_EXCEEDED.code;

type Options = {
  /** CONV-02: the article or the document of the page, the context of the next message; none elsewhere (CONV-07). */
  articleCode?: string | undefined;
  /** The question shown as sent from the first render, before `deliver` sends it (SITE-05). */
  firstQuestion?: string | undefined;
  firstDraft?: string | undefined;
};

export function useConversation({ articleCode, firstQuestion, firstDraft = '' }: Options) {
  const messages = useMessages();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [waiting, setWaiting] = useState<string | null>(firstQuestion ?? null);
  const [refusal, setRefusal] = useState<ConversationRefusal | null>(null);
  const [draft, setDraft] = useState(firstDraft);
  // CHAT-08, DEC-259: the question is asked again with the lighter model; the wait says so.
  const [isRetrying, setRetrying] = useState(false);
  // DEC-378: a new conversation leaves out the answer that the earlier one was waiting for.
  const session = useRef(0);

  /** Sends a question after the earlier turns; `submit` is its door for the reader. */
  async function deliver(question: string, earlier: Turn[], source: QuestionSource): Promise<void> {
    const current = session.current;
    const about = { source, article: articleCode ?? null, turn: earlier.length + 1 };
    capturePostHogEvent('question_asked', about);
    const form = new FormData();
    form.set('question', question);
    if (articleCode) form.set('articleCode', articleCode);
    for (const turn of earlier) form.append('conversation', turn.answerId);
    let result = await sendMessage(form, question, messages.refusals.other);
    // CHAT-08, DEC-259: the model refused for its quota, and gave the unit back: the question goes again, once, to the
    // lighter model, and the wait says so.
    if (session.current !== current) return;
    const isLighter = result.kind === 'refusal' && result.code === QUOTA_REFUSAL;
    if (isLighter) {
      capturePostHogEvent('answer_refused', { ...about, code: QUOTA_REFUSAL });
      setRetrying(true);
      form.set('lighterModel', '1');
      result = await sendMessage(form, question, messages.refusals.other);
      if (session.current !== current) return;
      setRetrying(false);
    }
    setWaiting(null);
    if (result.kind === 'refusal') {
      capturePostHogEvent('answer_refused', { ...about, code: result.code });
      setRefusal(result);
      setDraft(question);
      return;
    }
    capturePostHogEvent('answer_shown', { ...about, tiles: result.tiles, lighter: isLighter });
    const { answerId, answer, nextQuestion, replies } = result;
    setTurns([...earlier, { question, answerId, answer, nextQuestion, replies }]);
  }

  const isOver = turns.length >= MAX_CONVERSATION_TURNS;

  /** `isNew`: the question opens a new conversation (DEC-378). */
  function submit(message: string, source: QuestionSource, isNew = false): void {
    const question = message.trim();
    if ((!isNew && waiting !== null) || question.length < 2) return;
    if (isNew) restart();
    setWaiting(question);
    setRefusal(null);
    setDraft('');
    // CONV-06: a chip of the page asked after the last turn starts another conversation.
    const earlier = isNew || isOver ? [] : turns;
    if (isOver) setTurns([]);
    void deliver(question, earlier, source);
  }

  /** CONV-08, CONV-11: a tap on a reply or on the chip of a chapter sends it at once (DEC-333). */
  function submitChip(
    text: string,
    source: QuestionSource,
    { chapter = null, isNew = false }: { chapter?: number | null; isNew?: boolean } = {},
  ): void {
    if (!isNew && waiting !== null) return;
    capturePostHogEvent('chip_clicked', {
      placement: source === 'chapter_chip' ? 'chapter' : 'end',
      source,
      chapter,
      article: articleCode ?? null,
      turn: isNew || isOver ? 1 : turns.length + 1,
    });
    submit(text, source, isNew);
  }

  function restart(): void {
    session.current += 1;
    setTurns([]);
    setWaiting(null);
    setRetrying(false);
    setRefusal(null);
    setDraft('');
  }

  return {
    turns,
    waiting,
    refusal,
    draft,
    isRetrying,
    isOver,
    setDraft,
    deliver,
    submit,
    submitChip,
    restart,
  };
}

export type Conversation = ReturnType<typeof useConversation>;

// A failure of the action (the site down, a lost connection) is told as a refusal, without losing the message.
// `failure`: the text of the refusal, in the language of the page.
async function sendMessage(
  form: FormData,
  question: string,
  failure: string,
): Promise<ConversationResult> {
  try {
    return await askInArticle(form);
  } catch (error) {
    // CONV-13: the page is older than the site, whose server no longer knows its action. The page is loaded again and
    // asks the question itself; until then, the wait goes on.
    if (
      isActionOfOlderVersion(error) &&
      wasQuestionKept(question, storageOf('sessionStorage'), Date.now())
    ) {
      location.reload();
      return new Promise(() => {});
    }
    // ANA-11, DEC-275: no answer came back, which isn't a refusal of Léo: most often the reader left the page while
    // waiting, which cancels the request.
    return { kind: 'refusal', question, code: 'REQUEST_FAILED', text: failure, signIn: false };
  }
}
