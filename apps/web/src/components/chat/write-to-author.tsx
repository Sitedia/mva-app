'use client';
/**
 * CONT-05, DEC-380: « Écrire à Cédric », under an answer of Léo that lacks what the reader asked: opens the contact
 * form with his question in its message. The question waits in the storage of the tab, never in an address.
 */
import Button from '@mui/material/Button';
import type { AuthorMessages } from '@/messages/author.fr';
import { contactPath, QUESTION_KEY } from '@/navigation/contact-path';
import { useLanguage } from '@/messages/messages-provider';

export function WriteToAuthor({
  question,
  label,
}: {
  question: string;
  label: AuthorMessages['writeToAuthor'];
}) {
  function keepQuestion(): void {
    try {
      sessionStorage.setItem(QUESTION_KEY, question);
    } catch {
      // Without storage, the form opens empty.
    }
  }

  return (
    <Button
      href={contactPath(useLanguage(), 'project')}
      onClick={keepQuestion}
      variant="outlined"
      className="ph-no-capture"
      sx={{ alignSelf: 'flex-start' }}
    >
      {label}
    </Button>
  );
}
