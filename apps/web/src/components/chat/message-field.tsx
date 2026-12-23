'use client';
/**
 * The field of a conversation, a rounded bar with the button of the sending inside, shared by the window of Léo
 * (DEC-333) and by the thread in a page (StickyField). While the answer is written, the bar shimmers and says that Léo
 * prepares it (DEC-271).
 */
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import type { FormEvent, KeyboardEvent } from 'react';
import { roundSx } from '@/components/layout/bar-line';
import { Icon } from '@/components/layout/icon';
import { staticPathOf } from '@/languages/language-paths';
import { useLanguage, useMessages } from '@/messages/messages-provider';

export type MessageFieldProperties = {
  id: string;
  draft: string;
  isSending: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
};

export function MessageField({
  id,
  draft,
  isSending,
  onSubmit,
  onChange,
  onKeyDown,
}: MessageFieldProperties) {
  const messages = useMessages();
  const language = useLanguage();
  return (
    <Box
      component="form"
      // DEC-271: the field shimmers while the answer is written, the place a reader always sees.
      className={isSending ? 'field-thinking' : undefined}
      // DEC-292: without JavaScript, the question opens the page of a conversation with Léo.
      action={staticPathOf(language, 'chat')}
      method="get"
      onSubmit={onSubmit}
      sx={{
        display: 'flex',
        // The placeholder and the button on the same middle line.
        alignItems: 'center',
        gap: 1,
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        borderRadius: '27px',
        pl: 2.5,
        pr: 1,
        py: 0.75,
        '&:focus-within': { borderColor: 'primary.main' },
      }}
    >
      {/* The key of the sending (sendOnEnter) is read on a block, as on the root of a TextField. */}
      <Box onKeyDown={onKeyDown} sx={{ flex: 1 }}>
        <InputBase
          id={id}
          name="question"
          required
          multiline
          minRows={1}
          maxRows={6}
          placeholder={isSending ? messages.stickyField.thinking : messages.chat.headerPlaceholder}
          value={draft}
          onChange={event => onChange(event.target.value)}
          inputProps={{
            minLength: 2,
            maxLength: 2000,
            'aria-label': messages.chat.headerPlaceholder,
          }}
          sx={{
            width: '100%',
            py: 1,
            fontSize: 16,
            // The server renders the field without rows, which a browser shows on two lines until the script
            // sizes it: one line from the first paint, so that it never moves; the script still grows it.
            '& textarea': { height: '1.4375em' },
          }}
        />
      </Box>
      <IconButton
        type="submit"
        aria-label={messages.stickyField.send}
        disabled={isSending}
        sx={roundSx}
      >
        <Icon name="send" />
      </IconButton>
    </Box>
  );
}
