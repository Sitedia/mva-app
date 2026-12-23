/** A section of a page under its title (DEC-334): the reads that follow an article, the kits, the photos. */
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

type Properties = {
  id: string;
  title: string;
  /** The name of the section for the measure of the audience (`data-mva-section`, ANA-03). */
  measure?: string | undefined;
  children: ReactNode;
};

export function Section({ id, title, measure, children }: Properties) {
  return (
    <Stack
      component="section"
      aria-labelledby={id}
      spacing={3}
      {...(measure && { 'data-mva-section': measure })}
    >
      <Typography variant="h2" id={id}>
        {title}
      </Typography>
      {children}
    </Stack>
  );
}
