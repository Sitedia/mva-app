'use client';
/**
 * Two small pieces of the field of a conversation: the key that sends a message (CHAT-20), and the button that signs
 * in after a refusal where an account would help (ACC-08).
 */
import Button from '@mui/material/Button';
import type { KeyboardEvent } from 'react';
import { useMessages } from '@/messages/messages-provider';
import { PATHS } from '@/navigation/paths';

/** CHAT-20: Enter sends the question, Shift+Enter goes to a new line; never while a word is being composed. */
export function sendOnEnter(event: KeyboardEvent<HTMLDivElement>): void {
  const isSend = event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing;
  if (!isSend || !(event.target instanceof HTMLTextAreaElement)) return;
  event.preventDefault();
  event.target.form?.requestSubmit();
}

/** ACC-08: the button that signs in and brings the visitor back to the page. */
export function SignInButton({ returnPath }: { returnPath: string }) {
  const messages = useMessages();
  return (
    <Button variant="contained" href={`${PATHS.signIn}?retour=${encodeURIComponent(returnPath)}`}>
      {messages.refusals.signIn}
    </Button>
  );
}
