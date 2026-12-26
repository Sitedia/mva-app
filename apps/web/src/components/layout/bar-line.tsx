/** The line of the bar of the site, shared by the bar and by the menu that covers it: the name, then its buttons. */
import Container from '@mui/material/Container';
import type { ReactNode } from 'react';
import { HomeLink } from './home-link';

/** A round grey button of the bar. */
export const roundSx = {
  width: 40,
  height: 40,
  flexShrink: 0,
  bgcolor: 'background.fill',
  '&:hover': { bgcolor: 'background.fill' },
} as const;

/** DEC-378, DEC-411: the cross of a window stands out, black on the light theme and white on the dark one. */
export const closeSx = {
  ...roundSx,
  bgcolor: 'primary.main',
  color: 'primary.contrastText',
  '&:hover': { bgcolor: 'primary.main' },
} as const;

type Properties = { name: string; home: string; onHome?: () => void; children: ReactNode };

export function BarLine({ name, home, onHome, children }: Properties) {
  return (
    <Container sx={{ display: 'flex', alignItems: 'center', gap: 1, height: 64 }}>
      <HomeLink name={name} home={home} onHome={onHome} />
      {children}
    </Container>
  );
}
