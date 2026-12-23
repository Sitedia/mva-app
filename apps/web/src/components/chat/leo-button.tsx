'use client';
/**
 * The floating button of Léo (CONV-12, DEC-333, DEC-363), at the bottom right of every page, under the menu button of
 * the bar on a wide screen: a pill in the color of the ink (black on the light theme, white on the dark one), the size of
 * the buttons of that bar (DEC-379), « Demander à Léo » in small letters before its icon, so that the
 * reader sees it. The button opens a page folded, its icon alone; the words come out once, the first time the reader
 * scrolls up, the moment when a reader often looks for something, and folds away for good on that page once they scroll
 * down again. It is a link to the page of a conversation with Léo, which a browser without JavaScript follows.
 */
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { roundSx } from '@/components/layout/bar-line';
import { Icon } from '@/components/layout/icon';
import { useMessages } from '@/messages/messages-provider';

/** How far, in pixels, the reader scrolls in one direction before the words come out or fold: the small moves of a
 * finger, back and forth, change nothing. */
const TRAVEL = 40;

export function LeoButton({ href, onOpen }: { href: string; onOpen: () => void }) {
  const messages = useMessages();
  const areWordsShown = useAreWordsShown();
  return (
    <Fab
      component="a"
      href={href}
      aria-haspopup="dialog"
      variant="extended"
      // ANA-04: the reader goes to ask a question, as « Poser ma question » before DEC-333.
      data-mva-click="ask"
      // « Demander à Léo » stays the name of the button while it is folded.
      aria-label={messages.leo.launch}
      onClick={event => {
        event.preventDefault();
        onOpen();
      }}
      sx={{
        position: 'fixed',
        // On a wide screen, on the axis of the menu button of the bar, at the right of its column of 1040 px (the
        // `lg` of the theme), rather than against the edge of the screen; 20 px from the edge below (decision of the
        // author of 2026-12-15).
        right: 'max(20px, calc((100% - 1040px) / 2 + 16px))',
        bottom: 'calc(20px + env(safe-area-inset-bottom))',
        // The size of the round buttons of the bar (decision of the author of 2026-12-22); a round button of the same
        // height while the words are folded.
        height: roundSx.height,
        minHeight: roundSx.height,
        minWidth: roundSx.width,
        px: areWordsShown ? 2 : 1.125,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        textTransform: 'none',
        fontSize: 14,
        fontWeight: 400,
        boxShadow: 'none',
        transition: 'padding 250ms ease',
        '&:hover': { bgcolor: 'primary.main' },
        '&:active': { boxShadow: 'none' },
      }}
    >
      <Box
        component="span"
        aria-hidden
        sx={{
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          maxWidth: areWordsShown ? 240 : 0,
          mr: areWordsShown ? 0.75 : 0,
          opacity: areWordsShown ? 1 : 0,
          transition: 'max-width 250ms ease, margin 250ms ease, opacity 200ms ease',
        }}
      >
        {messages.leo.launch}
      </Box>
      {/* 22 px: the bubble fills less of its frame than the icons of the bar, and is then drawn as wide as they are. */}
      <Icon name="chat" size={22} />
    </Fab>
  );
}

/**
 * Whether the words show: once the reader has scrolled up by `TRAVEL` for the first time on the page, until they
 * scroll down by as much; then never again on that page. A new page starts over.
 */
function useAreWordsShown(): boolean {
  /** Where the words are on a page: not yet out, out, or folded for good. */
  type Phase = 'waiting' | 'shown' | 'done';
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>('waiting');
  useEffect(() => {
    setPhase('waiting');
    let current: Phase = 'waiting';
    let last = globalThis.scrollY;
    // Where the reader last turned back: the travel is measured from there.
    let turn = last;
    let isGoingUp = false;
    function update(): void {
      const position = globalThis.scrollY;
      const isMovingUp = position < last;
      if (position !== last && isMovingUp !== isGoingUp) {
        isGoingUp = isMovingUp;
        turn = last;
      }
      last = position;
      if (Math.abs(position - turn) < TRAVEL) return;
      if (current === 'waiting' && isGoingUp) current = 'shown';
      else if (current === 'shown' && !isGoingUp) current = 'done';
      setPhase(current);
    }
    globalThis.addEventListener('scroll', update, { passive: true });
    return () => globalThis.removeEventListener('scroll', update);
  }, [pathname]);
  return phase === 'shown';
}
