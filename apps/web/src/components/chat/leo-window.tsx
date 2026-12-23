'use client';
/**
 * The conversation in the window of Léo (CONV-12, DEC-333, DEC-334), in one column: the messages, then the field under
 * the thumb. It opens on one message of Léo and his question, « Quelle est votre question ? », on every page (DEC-363);
 * after the chip of a chapter, on the question of the chip. It proposes no reply to tap: the thread keeps the whole height.
 */
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useEffect, useRef } from 'react';
import { columnSx, gutterSx, scrollSx, WindowTitle } from '@/components/layout/full-screen-window';
import { useMessages } from '@/messages/messages-provider';
import { AnswerActions } from './answer-actions';
import { AnswerNotice } from './answer-notice';
import { AssistantBubble, QuestionBubble, ReaderBubble } from './bubbles';
import { ConversationOver, RefusalAlert, Wait } from './conversation-parts';
import { sendOnEnter } from './field-helpers';
import { MessageField } from './message-field';
import type { Conversation } from './use-conversation';

type Properties = {
  conversation: Conversation;
  /** Where the sign-in brings the visitor back, and the page that « Partager » shares. */
  returnPath: string;
};

export function LeoWindow({ conversation, returnPath }: Properties) {
  const messages = useMessages();
  const { turns, waiting, refusal, draft, isOver } = conversation;
  const lastTurn = turns.at(-1);

  // DEC-240: the last question of the reader stays at the top, while its answer is written and once it is there.
  const scroller = useRef<HTMLDivElement>(null);
  const lastQuestion = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!lastQuestion.current) return;
    scroller.current?.scrollTo({ top: lastQuestion.current.offsetTop - 16, behavior: 'smooth' });
  }, [waiting, turns.length]);

  // With a mouse, the reader writes at once; on a phone, the keyboard would hide the conversation.
  useEffect(() => {
    if (globalThis.matchMedia('(pointer: fine)').matches)
      document.querySelector<HTMLElement>('#leo-message')?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <Box ref={scroller} role="log" sx={scrollSx}>
        <Stack spacing={2} sx={{ ...columnSx, pt: 5, pb: 3 }}>
          <Box sx={{ pb: 1 }}>
            <WindowTitle title={messages.leo.title} />
          </Box>
          {!lastTurn && waiting === null && (
            <>
              <AssistantBubble>{messages.leo.hello}</AssistantBubble>
              <AssistantBubble>{messages.leo.question}</AssistantBubble>
            </>
          )}
          {turns.map(turn => {
            const isLast = turn === lastTurn;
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
                  <Stack spacing={0.5}>
                    <AnswerActions
                      targetId={`answer-${turn.answerId}`}
                      title={turn.question}
                      path={returnPath}
                    />
                    <AnswerNotice />
                  </Stack>
                )}
                {turn.nextQuestion && <QuestionBubble question={turn.nextQuestion} />}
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
        </Stack>
      </Box>
      {!isOver && (
        <Box sx={gutterSx}>
          <Box sx={{ ...columnSx, pt: 1, pb: 'calc(16px + env(safe-area-inset-bottom))' }}>
            <MessageField
              id="leo-message"
              draft={draft}
              isSending={waiting !== null}
              onSubmit={event => {
                event.preventDefault();
                conversation.submit(draft, 'typed');
              }}
              onChange={conversation.setDraft}
              onKeyDown={sendOnEnter}
            />
          </Box>
        </Box>
      )}
    </>
  );
}
