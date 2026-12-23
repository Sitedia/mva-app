'use client';
/**
 * DS-08: the width of the screen, its scroll bar included, as `--screen-width` on the root. The menu, the windows and
 * the slideshow take it, so that their scroll bar covers the one of the page, at the same place. `100vw` doesn't do it:
 * a browser may count it without the place kept for the scroll bar (`scrollbar-gutter: stable`).
 */
import { useEffect } from 'react';

export function ScreenWidth() {
  useEffect(() => {
    const measure = (): void =>
      document.documentElement.style.setProperty('--screen-width', `${globalThis.innerWidth}px`);
    measure();
    globalThis.addEventListener('resize', measure);
    return () => globalThis.removeEventListener('resize', measure);
  }, []);
  return null;
}

/** The width of a window over the whole screen, before the script has measured it: the width of the viewport. */
export const SCREEN_WIDTH = 'var(--screen-width, 100vw)';
