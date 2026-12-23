'use client';
/** METH-04: the name of a notion of the panel « Méthode utilisée »; a tap asks Léo what the base knows about it. */
import Link from '@mui/material/Link';
import { useMessages } from '@/messages/messages-provider';
import { useLeo } from './leo-provider';

export function NotionQuestion({ name, question }: { name: string; question: string }) {
  const messages = useMessages();
  const { askAboutNotion } = useLeo();
  return (
    <Link
      component="button"
      type="button"
      aria-label={messages.conversation.askChip(question)}
      aria-haspopup="dialog"
      data-mva-click="follow-up"
      onClick={() => askAboutNotion(question)}
      sx={{ font: 'inherit', textAlign: 'left', verticalAlign: 'baseline' }}
    >
      {name}
    </Link>
  );
}
