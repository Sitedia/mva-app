'use client';
/**
 * The checklist in a window over the page (GLIST-09, DEC-334): every link to `/ma-liste`, from the bar, the menu or a
 * text, opens it, and its cross brings the reader back to the place they had in the page. The links stay links: without
 * JavaScript, or in a new tab, they open the page of the list.
 */
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import {
  columnSx,
  FullScreenWindow,
  scrollSx,
  WindowTitle,
} from '@/components/layout/full-screen-window';
import { openGearList } from '@/gear-list/open-gear-list';
import { staticPathOf } from '@/languages/language-paths';
import { useLanguage, useMessages } from '@/messages/messages-provider';
import type { GearListContent } from './gear-list-editor';

// Loaded at the first opening.
const GearList = dynamic(async () => {
  const { GearList } = await import('./gear-list');
  return GearList;
});

export function GearListWindow() {
  const messages = useMessages();
  const path = staticPathOf(useLanguage(), 'gearList');
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    // Before the link itself, which leaves a click already handled alone.
    function followLink(event: MouseEvent): void {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      const { origin, pathname } = globalThis.location;
      // A click that asks for a new tab keeps it.
      const isNewTab = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
      if (isNewTab || pathname === path || link?.origin !== origin || link.pathname !== path)
        return;
      event.preventDefault();
      setOpen(true);
    }
    globalThis.addEventListener('click', followLink, { capture: true });
    return () => globalThis.removeEventListener('click', followLink, { capture: true });
  }, [path]);

  return (
    <FullScreenWindow
      name="checklist"
      title={messages.gearList.title}
      closeLabel={messages.gearList.close}
      isOpen={isOpen}
      onOpenChange={setOpen}
    >
      <Box sx={scrollSx}>
        <Stack spacing={3} sx={{ ...columnSx, pt: 5, pb: 8 }}>
          <WindowTitle title={messages.gearList.title} />
          <LoadedList path={path} />
        </Stack>
      </Box>
    </FullScreenWindow>
  );
}

/** The list, read at each opening; its page when it cannot be read. */
function LoadedList({ path }: { path: string }) {
  const [content, setContent] = useState<GearListContent | null>();
  useEffect(() => {
    async function load(): Promise<void> {
      try {
        setContent(await openGearList());
      } catch {
        globalThis.location.assign(path);
      }
    }
    void load();
  }, [path]);
  return content === undefined ? (
    <CircularProgress size={20} sx={{ display: 'block', mx: 'auto' }} />
  ) : (
    <GearList content={content} />
  );
}
