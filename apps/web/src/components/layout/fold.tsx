'use client';
/**
 * A folded panel of a page (DEC-334): « Sécurité », « Témoignages », « Notions liées », « Sources », each with its number
 * of lines, in an `Accordion` of MUI without its card. Its text stays in the HTML of the server, folded. Its opening is
 * what the measure of the audience counts (`data-mva-panel`, VISIT-07), and the small link « Source » of a testimony
 * opens it (`OPEN_FOLD_EVENT`). Panels that follow one another share their line (`Folds`). Its lines are a `List` of
 * MUI, each a `FoldLine` behind its bullet. « Sécurité » has its title and its number in the color of a warning (`tone`).
 */
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type ReactNode } from 'react';
import { recordPanelOpened } from '@/measure/page-view';
import { Icon } from './icon';

/** The event that opens the panel of an id (`detail`), sent by the link « Source » of a testimony. */
export const OPEN_FOLD_EVENT = 'mva-open-fold';

type Properties = {
  title: string;
  count: number;
  /** The name of the panel for the measure (VISIT-07). */
  panel?: string;
  /** Its name as a section of the page (ANA-03). */
  measure?: string;
  id?: string;
  /** « warning »: its title and its number in the color of a warning (« Sécurité »). */
  tone?: 'warning';
  /** Its lines, each a `FoldLine`. */
  children: ReactNode;
};

export function Fold({ title, count, panel, measure, id, tone, children }: Properties) {
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    function onOpen(event: Event): void {
      if ((event as CustomEvent<string>).detail === id) setOpen(true);
    }
    globalThis.addEventListener(OPEN_FOLD_EVENT, onOpen);
    return () => globalThis.removeEventListener(OPEN_FOLD_EVENT, onOpen);
  }, [id]);

  function onChange(_event: unknown, isExpanded: boolean): void {
    setOpen(isExpanded);
    if (isExpanded && panel) recordPanelOpened(panel);
  }

  return (
    <Accordion
      expanded={isOpen}
      onChange={onChange}
      disableGutters
      elevation={0}
      square
      {...(panel && { 'data-mva-panel': panel })}
      {...(measure && { 'data-mva-section': measure })}
      {...(id && { id })}
      sx={accordionSx}
    >
      <AccordionSummary expandIcon={<Icon name="more" />} sx={summarySx}>
        <Typography component="span" sx={{ fontWeight: 500, ...(tone === 'warning' && warningSx) }}>
          {title}{' '}
          <Box
            component="span"
            sx={{
              ml: 0.5,
              fontWeight: 400,
              color: tone === 'warning' ? 'inherit' : 'text.secondary',
            }}
          >
            {count}
          </Box>
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        <List disablePadding sx={linesSx}>
          {children}
        </List>
      </AccordionDetails>
    </Accordion>
  );
}

/** A line of a panel: a `ListItem` of MUI behind a bullet, whose text flows as a paragraph. */
export function FoldLine({ isHidden, children }: { isHidden?: boolean; children: ReactNode }) {
  return (
    <ListItem disablePadding sx={isHidden ? hiddenSx : lineSx}>
      {children}
    </ListItem>
  );
}

/** The panels of a page, one under the other inside a bordered paper card. */
export function Folds({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        borderRadius: '18px',
        overflow: 'hidden',
        '&:empty': { display: 'none' },
      }}
    >
      {children}
    </Box>
  );
}

const HOVER = '@media (hover: hover) and (pointer: fine)';

const accordionSx = {
  bgcolor: 'transparent',
  borderBottom: 1,
  borderColor: 'divider',
  '&:last-of-type': { borderBottom: 0 },
  '&::before': { display: 'none' },
} as const;

const summarySx = {
  minHeight: 56,
  px: { xs: 2.25, sm: 2.75 },
  transition: 'background-color 180ms ease',
  [HOVER]: {
    '&:hover': { bgcolor: 'background.fill' },
  },
  '& .MuiAccordionSummary-content': { my: 0 },
  '& .MuiAccordionSummary-expandIconWrapper': {
    color: 'text.primary',
    transition: 'transform 200ms',
  },
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': { transform: 'rotate(45deg)' },
} as const;

const warningSx = {
  color: 'warning.dark',
  '[data-theme="dark"] &': { color: 'warning.main' },
} as const;

const lineSx = {
  display: 'list-item',
  width: 'auto',
  ml: 2.5,
  pl: 0.5,
  '&::marker': { color: 'text.secondary' },
} as const;

/** In the HTML, not on the screen. */
const hiddenSx = { display: 'none' } as const;

const linesSx = {
  listStyleType: 'disc',
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
  px: { xs: 2.25, sm: 2.75 },
  pt: 1.75,
  pb: 2.5,
  borderTop: 1,
  borderColor: 'divider',
  fontSize: 15,
  lineHeight: 1.55,
  overflowWrap: 'anywhere',
} as const;
