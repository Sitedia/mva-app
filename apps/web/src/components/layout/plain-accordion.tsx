/**
 * DEC-334: a part folded under its title, an accordion of MUI without its card: no shadow, no background, a thin line
 * above it, as the folds of a page.
 */
import ExpandMore from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import type { ReactNode } from 'react';

export function PlainAccordion({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <Accordion disableGutters elevation={0} square sx={accordionSx}>
      <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
        {title}
      </AccordionSummary>
      <AccordionDetails sx={{ px: 0, pt: 0 }}>{children}</AccordionDetails>
    </Accordion>
  );
}

const accordionSx = {
  bgcolor: 'transparent',
  borderTop: 1,
  borderColor: 'divider',
  '&::before': { display: 'none' },
} as const;
