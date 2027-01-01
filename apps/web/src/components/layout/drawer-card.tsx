'use client';
/**
 * A card that opens a drawer from the bottom of the screen (DEC-419). The drawer closes by a swipe down, its cross, a tap
 * beside it, Escape, or the back button. Its content is in the HTML of the server, closed or not (no portal, always
 * mounted), so that a search engine reads it. Open, the page behind it doesn't scroll (`data-drawer-open`, theme.css), and
 * the place of its scroll bar stays kept (DS-08); the drawer always has its own.
 */
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import { useState, type ReactNode } from 'react';
import { Icon } from './icon';
import { addEntry, leaveEntry, useHistoryEntry } from './use-history-entry';

type Properties = {
  /** Its name in the history, its own on the page. */
  name: string;
  /** The name of the drawer, for a screen reader. */
  title: string;
  closeLabel: string;
  card: ReactNode;
  /** A dashed border, for what nobody has made yet. */
  isDashed?: boolean;
  children: ReactNode;
};

export function DrawerCard({
  name,
  title,
  closeLabel,
  card,
  isDashed = false,
  children,
}: Properties) {
  const [isOpen, setIsOpen] = useState(false);
  useHistoryEntry(name, setIsOpen);

  function open(): void {
    setIsOpen(true);
    addEntry(name);
  }

  function close(): void {
    setIsOpen(false);
    leaveEntry(name);
  }

  return (
    <>
      <ButtonBase
        onClick={open}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        sx={isDashed ? dashedSx : cardSx}
      >
        {card}
      </ButtonBase>
      <SwipeableDrawer
        anchor="bottom"
        open={isOpen}
        onOpen={open}
        onClose={close}
        disableSwipeToOpen
        disableDiscovery
        ModalProps={{ keepMounted: true, disablePortal: true, disableScrollLock: true }}
        slotProps={{
          // A finger beside the drawer or on its head never scrolls the page.
          backdrop: { sx: { touchAction: 'none' } },
          paper: { role: 'dialog', 'aria-modal': true, 'aria-label': title, sx: paperSx },
        }}
      >
        <Box sx={headSx} data-drawer-open={isOpen || undefined}>
          <Box aria-hidden sx={handleSx} />
          <IconButton aria-label={closeLabel} onClick={close} sx={closeSx}>
            <Icon name="close" />
          </IconButton>
        </Box>
        <Box sx={contentSx}>{children}</Box>
      </SwipeableDrawer>
    </>
  );
}

const cardSx = {
  display: 'block',
  width: '100%',
  p: 2.25,
  textAlign: 'left',
  font: 'inherit',
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  borderRadius: '16px',
  transition: 'border-color 180ms ease, background-color 180ms ease',
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover': { bgcolor: 'background.fill', borderColor: 'text.secondary' },
  },
  '&:focus-visible': { borderColor: 'text.primary' },
} as const;

const dashedSx = { ...cardSx, borderStyle: 'dashed', borderColor: 'text.disabled' } as const;

const paperSx = {
  maxWidth: 700,
  maxHeight: '90dvh',
  mx: 'auto',
  borderRadius: '20px 20px 0 0',
  bgcolor: 'background.default',
  backgroundImage: 'none',
} as const;

const headSx = {
  position: 'relative',
  touchAction: 'none',
  flexShrink: 0,
  height: 52,
} as const;

const handleSx = {
  position: 'absolute',
  top: 10,
  left: 'calc(50% - 20px)',
  width: 40,
  height: 5,
  borderRadius: 3,
  bgcolor: 'text.disabled',
} as const;

const closeSx = { position: 'absolute', top: 6, right: 8 } as const;

/** Never `overflowX: 'hidden'`: MUI would take a finger that scrolls the content for a swipe that closes the drawer. */
const contentSx = {
  overflowY: 'scroll',
  overscrollBehavior: 'contain',
  px: 2.5,
  pb: 'calc(24px + env(safe-area-inset-bottom))',
} as const;
