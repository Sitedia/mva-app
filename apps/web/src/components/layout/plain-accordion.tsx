/**
 * DEC-334: a part folded under its title, an accordion of MUI without its card: no shadow, no background, a thin line
 * above it, as the folds of a page.
 */
import ExpandMore from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import type { ReactNode } from 'react';

type Properties = { title: ReactNode; isOpenAtFirst?: boolean; children: ReactNode };

export function PlainAccordion({ title, isOpenAtFirst = false, children }: Properties) {
  return (
    <Accordion defaultExpanded={isOpenAtFirst} disableGutters elevation={0} square sx={accordionSx}>
      <AccordionSummary expandIcon={<ExpandMore />} sx={summarySx}>
        {title}
      </AccordionSummary>
      <AccordionDetails sx={detailsSx}>{children}</AccordionDetails>
    </Accordion>
  );
}

const accordionSx = {
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  borderRadius: '14px',
  overflow: 'hidden',
  '&::before': { display: 'none' },
} as const;

const summarySx = {
  px: { xs: 2, sm: 2.5 },
  transition: 'background-color 180ms ease',
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover': { bgcolor: 'background.fill' },
  },
} as const;

const detailsSx = {
  px: { xs: 2, sm: 2.5 },
  pt: 1.5,
  pb: 2,
  borderTop: 1,
  borderColor: 'divider',
} as const;
