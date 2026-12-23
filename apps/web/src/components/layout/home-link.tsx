'use client';
/** The name of the site in its bar, a link to the home page; on the home page itself, it goes back to its top (NAV-01). */
import Link from '@mui/material/Link';
import type { MouseEvent } from 'react';

type Properties = { name: string; home: string; onHome?: (() => void) | undefined };

export function HomeLink({ name, home, onHome }: Properties) {
  function follow(event: MouseEvent): void {
    onHome?.();
    const { pathname, search } = globalThis.location;
    if (pathname !== home || search) return;
    event.preventDefault();
    globalThis.scrollTo({ top: 0 });
  }
  return (
    <Link
      href={home}
      underline="none"
      onClick={follow}
      sx={{
        mr: 'auto',
        fontSize: 18,
        fontWeight: 500,
        letterSpacing: '-0.01em',
      }}
    >
      {name}
    </Link>
  );
}
