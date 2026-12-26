'use client';
/**
 * The thread of a conversation in a page (DEC-235): the page of a conversation with Léo (SITE-05); elsewhere the conversation is in the window of Léo (LeoProvider, DEC-333). The messages of
 * the reader in light grey bubbles, the answers of the site as free text, the last one ended by its icons and its
 * notice; a sent question goes to the top of the screen while its answer is written, and stays there once the answer
 * is there (DEC-240). Without JavaScript, the field opens the page of a conversation with its question.
 *
 * - `question` and `isAutoSent`: a question prepared by the page: sent at once when `isAutoSent`, else left in the
 *   field for the reader to send.
 * - `opener` and `openerReply`: the first question of Léo, written in advance, and its reply in a chip (CONV-08).
 * - `field`: fixed at the bottom of the screen, or `inline-first` (DEC-281): in the page, under the
 *   opener, until the first message is sent, then fixed.
 */
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useEffect, useRef } from 'react';
import { takeUnsentQuestion } from '@/conversation/unsent-question';
import { storageOf } from '@/measure/send';
import { useMessages } from '@/messages/messages-provider';
import { AnswerActions } from './answer-actions';
import { AnswerNotice } from './answer-notice';
import { AssistantBubble, ReaderBubble } from './bubbles';
import { ClosingQuestion } from './closing-question';
import { ConversationOver, RefusalAlert, Wait } from './conversation-parts';
import { sendOnEnter } from './field-helpers';
import { STICKY_FIELD_SPACE, StickyField } from './sticky-field';
import { useConversation } from './use-conversation';

type Properties = {
  /** Where the sign-in brings the visitor back, and the page that « Partager » shares. */
  returnPath: string;
  question?: string;
  isAutoSent?: boolean;
  opener?: string;
  openerReply?: string;
  field?: 'fixed' | 'inline-first';
};

export function ChatThread({
  returnPath,
  question,
  isAutoSent = false,
  opener,
  openerReply,
  field: placement = 'fixed',
}: Properties) {
  const messages = useMessages();
  const conversation = useConversation({
    // A prepared question sent at once is shown as sent from the first render, on the server too.
    firstQuestion: isAutoSent ? question : undefined,
    firstDraft: isAutoSent ? '' : question,
  });
  const { turns, waiting, refusal, isOver } = conversation;

  const lastQuestion = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (waiting !== null || turns.length > 0)
      lastQuestion.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [waiting, turns.length]);

  // SITE-05: the prepared question of the address, sent once, when the page opens.
  const autoSent = useRef(false);
  useEffect(() => {
    if (!isAutoSent || !question || autoSent.current) return;
    // React refuses a Server Function called during the initial render (error 441): the question leaves once the page
    // has hydrated, on the next turn of the event loop; it counts as sent only when it leaves.
    const timer = setTimeout(() => {
      autoSent.current = true;
      void conversation.deliver(question, [], 'prepared');
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // CONV-13: the question kept before the page was loaded again; a page that sends its own question leaves it in the
  // field.
  useEffect(() => {
    const timer = setTimeout(() => {
      const unsent = takeUnsentQuestion(storageOf('sessionStorage'));
      if (unsent === null || unsent === question) return;
      if (isAutoSent) conversation.setDraft(unsent);
      else conversation.submit(unsent, 'resent');
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const isIdle = waiting === null && !isOver;
  const isFieldInline = placement === 'inline-first' && turns.length === 0 && waiting === null;

  return (
    <Box
      component="section"
      aria-label={messages.conversation.title}
      data-mva-section="conversation"
    >
      {/* data-conversation-page: the footer of the site hides while the field is fixed at the bottom of the screen
          (theme.css), which replaces it; a field in the page (DEC-292) keeps the footer under it (DEC-313). */}
      <Stack spacing={3} {...(!isFieldInline && { 'data-conversation-page': '' })}>
        {opener && (
          <ClosingQuestion
            question={opener}
            replies={openerReply ? [openerReply] : []}
            isActive={isIdle && turns.length === 0}
            onReply={reply => conversation.submitChip(reply, 'opener_chip')}
          />
        )}
        {turns.map((turn, index) => {
          const isLast = index === turns.length - 1;
          return (
            <Stack key={turn.answerId} spacing={2}>
              <ReaderBubble
                text={turn.question}
                ref={isLast && waiting === null ? lastQuestion : undefined}
              />
              <AssistantBubble>
                <Box id={`answer-${turn.answerId}`}>{turn.answer}</Box>
              </AssistantBubble>
              {isLast && (
                <Stack spacing={1}>
                  <AnswerActions
                    targetId={`answer-${turn.answerId}`}
                    title={turn.question}
                    path={returnPath}
                  />
                  <AnswerNotice />
                </Stack>
              )}
              {turn.nextQuestion && (
                <ClosingQuestion
                  question={turn.nextQuestion}
                  replies={turn.replies}
                  isActive={isIdle && isLast}
                  onReply={reply => conversation.submitChip(reply, 'closing_chip')}
                />
              )}
            </Stack>
          );
        })}
        {waiting !== null && (
          <>
            <ReaderBubble text={waiting} ref={lastQuestion} />
            <AssistantBubble>
              <Wait isRetrying={conversation.isRetrying} />
            </AssistantBubble>
          </>
        )}
        {refusal && <RefusalAlert refusal={refusal} returnPath={returnPath} />}
        {isOver && <ConversationOver onRestart={conversation.restart} />}
        {/* The space under the text keeps its end visible over the fixed field. */}
        {!isFieldInline && <Box aria-hidden sx={{ height: STICKY_FIELD_SPACE }} />}
        {!isOver && (
          <StickyField
            draft={conversation.draft}
            isSending={waiting !== null}
            onSubmit={event => {
              event.preventDefault();
              conversation.submit(conversation.draft, 'typed');
            }}
            onChange={conversation.setDraft}
            onKeyDown={sendOnEnter}
            isInline={isFieldInline}
          />
        )}
      </Stack>
    </Box>
  );
}
