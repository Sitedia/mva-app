'use client';
/**
 * The parts of a conversation that its two frames share (the window of Léo and the thread in a page, DEC-333): the wait
 * of an answer, its refusal, and the end of a conversation (CONV-06).
 */
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMessages } from '@/messages/messages-provider';
import { AnswerSteps } from './answer-steps';
import { SignInButton } from './field-helpers';
import type { ConversationRefusal } from './use-conversation';

/** The steps of the answer while Léo writes it. */
export function Wait({ isRetrying }: { isRetrying: boolean }) {
  const messages = useMessages();
  return (
    <>
      {isRetrying && (
        <Typography role="status" sx={{ mb: 1, color: 'text.secondary' }}>
          {messages.conversation.retrying}
        </Typography>
      )}
      <AnswerSteps />
    </>
  );
}

export function RefusalAlert({
  refusal,
  returnPath,
}: {
  refusal: ConversationRefusal;
  returnPath: string;
}) {
  return (
    <Alert severity="warning" role="alert">
      <Stack spacing={1.5}>
        <span>{refusal.text}</span>
        {refusal.signIn && <SignInButton returnPath={returnPath} />}
      </Stack>
    </Alert>
  );
}

/** CONV-06: the conversation holds no more message; the reader may start another one. */
export function ConversationOver({ onRestart }: { onRestart: () => void }) {
  const messages = useMessages();
  return (
    <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <Typography variant="body2">{messages.conversation.over}</Typography>
      <Button variant="contained" onClick={onRestart}>
        {messages.conversation.restart}
      </Button>
    </Stack>
  );
}
