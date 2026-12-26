'use client';
/**
 * The small link « Source » of a testimony (MD-14): it opens the folded sources of the page (MD-13), where the address
 * of the testimony is, and scrolls to them. Without JavaScript, the link still leads to the panel.
 */
import Link from '@mui/material/Link';
import type { MouseEvent } from 'react';
import { OPEN_FOLD_EVENT } from '@/components/layout/fold';
import { useMessages } from '@/messages/messages-provider';

export function SourceLink({ target }: { target: string }) {
  const messages = useMessages();
  // DEC-411: without following the anchor, whose entry of the history Next.js doesn't know (the back button would leave
  // the next page on the screen).
  function openPanel(event: MouseEvent) {
    event.preventDefault();
    globalThis.dispatchEvent(new CustomEvent(OPEN_FOLD_EVENT, { detail: target }));
    document.querySelector(`#${CSS.escape(target)}`)?.scrollIntoView();
  }
  return (
    <Link
      component="a"
      href={`#${target}`}
      onClick={openPanel}
      sx={{ fontSize: 14, color: 'text.secondary', whiteSpace: 'nowrap' }}
    >
      {messages.article.testimonySource}
    </Link>
  );
}
