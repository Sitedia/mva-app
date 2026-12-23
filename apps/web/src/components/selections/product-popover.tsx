'use client';
/**
 * The interactive dialog of a product linked in the text of an article (SEL-06, DEC-336): a MUI `Dialog` centered on
 * the screen, instead of a native HTML `popover`, so that its opening mutates the DOM and appears in PostHog session
 * recordings. Opening it sends `ProductMenuOpenedEvent` (VISIT-08).
 */
import OpenInNew from '@mui/icons-material/OpenInNew';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/layout/icon';
import { recordProductMenuOpened } from '@/measure/page-view';

type Properties = {
  code: string;
  label: ReactNode;
  closeLabel: string;
  children: ReactNode;
};

export function ProductPopover({ code, label, closeLabel, children }: Properties) {
  const [isOpen, setOpen] = useState(false);

  function open(): void {
    setOpen(true);
    recordProductMenuOpened(code);
  }

  return (
    <>
      <Box
        component="button"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={open}
        sx={buttonSx}
      >
        {label}
        {/* DEC-252: a small icon of an external link after its words: the product leads to another site, its shop. */}
        <OpenInNew
          aria-hidden
          sx={{ fontSize: '0.85em', ml: 0.25, verticalAlign: '-0.1em', textDecoration: 'none' }}
        />
      </Box>
      <Dialog
        open={isOpen}
        onClose={() => setOpen(false)}
        data-mva-product-menu={code}
        slotProps={{ paper: { sx: paperSx } }}
      >
        <IconButton
          aria-label={closeLabel}
          onClick={() => setOpen(false)}
          size="small"
          sx={closeSx}
        >
          <Icon name="close" size={18} />
        </IconButton>
        {children}
      </Dialog>
    </>
  );
}

const buttonSx = {
  p: 0,
  border: 0,
  bgcolor: 'transparent',
  color: 'inherit',
  font: 'inherit',
  textDecoration: 'underline',
  textUnderlineOffset: 3,
  cursor: 'pointer',
} as const;

const paperSx = {
  position: 'relative',
  m: 2,
  width: 'calc(100% - 32px)',
  maxWidth: 380,
  color: 'text.primary',
  overflow: 'hidden',
} as const;

const closeSx = {
  position: 'absolute',
  top: 8,
  right: 8,
  zIndex: 1,
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  '&:hover': { bgcolor: 'background.paper' },
} as const;
