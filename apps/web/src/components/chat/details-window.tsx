'use client';
/**
 * DEC-256: a window under an answer (« Sécurité », « Sources », « Témoignages »): a plain link that opens a modal
 * dialog of the browser. The page behind it is inert, so that a click outside the window closes it without reaching a
 * link of the page (a partner link opened by mistake); its title and « Fermer » stay at its top while its content
 * scrolls; it keeps a margin above and under it, where a click closes it.
 */
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRef, type MouseEvent, type ReactNode } from 'react';
import { useMessages } from '@/messages/messages-provider';

type Properties = { id: string; title: string; children: ReactNode };

export function DetailsWindow({ id, title, children }: Properties) {
  const messages = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);

  // A click on the dialog itself, not on its content, is a click on its backdrop.
  function closeOutside(event: MouseEvent<HTMLDialogElement>): void {
    if (event.target === event.currentTarget) dialog.current?.close();
  }

  return (
    <>
      <Link
        component="button"
        type="button"
        variant="body2"
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={() => dialog.current?.showModal()}
      >
        {title}
      </Link>
      <Box
        component="dialog"
        ref={dialog}
        id={id}
        aria-label={title}
        onClick={closeOutside}
        sx={dialogSx}
      >
        <Stack sx={{ maxHeight: 'inherit' }}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              px: 3,
              pt: 3,
              pb: 2,
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Typography variant="h3" component="h2">
              {title}
            </Typography>
            <Link
              component="button"
              type="button"
              variant="body2"
              onClick={() => dialog.current?.close()}
            >
              {messages.answerDetails.close}
            </Link>
          </Stack>
          <Box sx={{ overflowY: 'auto', px: 3, pt: 2, pb: 3 }}>{children}</Box>
        </Stack>
      </Box>
    </>
  );
}

const dialogSx = {
  width: 'min(92vw, 640px)',
  // A margin of 48 px above and under the window, where a click closes it.
  maxHeight: 'calc(100dvh - 96px)',
  p: 0,
  overflow: 'hidden',
  border: 1,
  borderColor: 'divider',
  borderRadius: 1,
  bgcolor: 'background.paper',
  color: 'text.primary',
  '&::backdrop': { backgroundColor: 'rgb(0 0 0 / 40%)' },
} as const;
