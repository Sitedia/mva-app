'use client';
/**
 * A window over the whole screen, on a phone and on a computer alike (DEC-334): Léo (CONV-12) and the checklist
 * (GLIST-09). A modal `<dialog>`: the page behind is inert and keeps its place; the bar of the site, its name and the
 * cross, then the content, rendered only while it is open, which starts with its title (`WindowTitle`). Its opening adds an entry to the history, so that the back button closes
 * the window instead of leaving the page. A link followed in it closes it.
 */
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { homePathOf } from '@/languages/languages';
import { useLanguage, useMessages } from '@/messages/messages-provider';
import { BarLine, roundSx } from './bar-line';
import { Icon } from './icon';
import { PageHead } from './page-head';
import { SCREEN_WIDTH } from './screen-width';

type Properties = {
  /** Its name in the history. */
  name: string;
  title: string;
  closeLabel: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  children: ReactNode;
};

/** The entry that the opening of a window added to the history. */
function isEntryOf(name: string): boolean {
  return (globalThis.history.state as { window?: string } | null)?.window === name;
}

export function FullScreenWindow({
  name,
  title,
  closeLabel,
  isOpen,
  onOpenChange,
  children,
}: Properties) {
  const pathname = usePathname();
  const siteName = useMessages().site.name;
  const home = homePathOf(useLanguage());
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // Before the effects of the content, which may then take the focus.
  useLayoutEffect(() => {
    const current = dialog.current;
    if (!current || current.open === isOpen) return;
    if (isOpen) {
      current.showModal();
      // The cross takes the focus, not the name of the site, the first link of the window.
      closeButton.current?.focus();
      if (!isEntryOf(name))
        globalThis.history.pushState({ ...globalThis.history.state, window: name }, '');
    } else current.close();
  }, [isOpen, name]);

  useEffect(() => {
    const followHistory = (): void => onOpenChange(isEntryOf(name));
    globalThis.addEventListener('popstate', followHistory);
    return () => globalThis.removeEventListener('popstate', followHistory);
  }, [name, onOpenChange]);

  // A link followed in the window shows its page; the back button then finds the window again, as a reload does.
  useEffect(() => {
    onOpenChange(isEntryOf(name));
  }, [pathname, name, onOpenChange]);

  // Every way to close it ends here: the cross, Escape, the back button, a link.
  function onClose(): void {
    onOpenChange(false);
    if (isEntryOf(name)) globalThis.history.back();
  }

  // A link to the very page behind the window navigates nowhere: it closes the window.
  function followLink(event: MouseEvent): void {
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (link?.href !== globalThis.location.href) return;
    event.preventDefault();
    onOpenChange(false);
  }

  return (
    <Box
      component="dialog"
      ref={dialog}
      data-window
      data-full-screen
      aria-label={title}
      onClose={event => {
        // The close of a window of an answer, inside this one, is not its own.
        if (event.target === dialog.current) onClose();
      }}
      onClickCapture={followLink}
      sx={windowSx}
    >
      <Stack sx={{ height: '100%' }}>
        {/* DEC-334: the bar of the site, as on the page behind. */}
        <Box sx={gutterSx}>
          <BarLine name={siteName} home={home} onHome={() => onOpenChange(false)}>
            <IconButton
              ref={closeButton}
              aria-label={closeLabel}
              onClick={() => onOpenChange(false)}
              sx={closeSx}
            >
              <Icon name="close" />
            </IconButton>
          </BarLine>
        </Box>
        {isOpen && children}
      </Stack>
    </Box>
  );
}

/** The title of a window, at the top of its content, as the one of a page. */
export function WindowTitle({ title }: { title: string }) {
  return <PageHead title={title} component="h2" />;
}

/** The column of a window, as wide as the one of a page. */
export const columnSx = { width: '100%', maxWidth: 660, mx: 'auto', px: 2.5 } as const;

/** The part of a window that scrolls, its scroll bar always there, where the one of the page is (DEC-334). */
export const scrollSx = {
  position: 'relative',
  flex: 1,
  overflowY: 'scroll',
  overscrollBehavior: 'contain',
} as const;

/**
 * A part of a window that doesn't scroll, beside the scroll bar of the part that does: the same place kept on its right,
 * so that its column lines up with the one that scrolls.
 */
export const gutterSx = { overflowY: 'hidden', scrollbarGutter: 'stable' } as const;

/** DEC-378: the cross stands out, black on the light theme and white on the dark one. */
const closeSx = {
  ...roundSx,
  bgcolor: 'primary.main',
  color: 'primary.contrastText',
  '&:hover': { bgcolor: 'primary.main' },
} as const;

const windowSx = {
  position: 'fixed',
  inset: 0,
  // Over the scroll bar of the page (DEC-334).
  width: SCREEN_WIDTH,
  maxWidth: 'none',
  // The height follows the keyboard of a phone (`interactiveWidget` of the layout).
  height: '100dvh',
  maxHeight: 'none',
  m: 0,
  p: 0,
  border: 0,
  bgcolor: 'background.default',
  color: 'text.primary',
} as const;
