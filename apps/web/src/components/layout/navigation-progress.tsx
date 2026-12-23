'use client';
/**
 * NAV-04: a thin bar at the top of the screen while a page loads, so that a tap on a slow network shows at once that
 * something happens. It starts with the navigation of the router (`onRouterTransitionStart`), after a short delay so
 * that a fast page doesn't flash it, runs while the server answers, and fills up then fades when the URL of the page
 * has changed: a `LinearProgress` of MUI, in the ochre of the buttons. A navigation to the current URL, or one that
 * never ends, doesn't keep it.
 */
import LinearProgress from '@mui/material/LinearProgress';
import { keyframes } from '@mui/material/styles';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { NAVIGATION_START_EVENT } from './navigation-progress-event';

// Under this delay, a page shows without the bar.
const SHOW_DELAY_MILLISECONDS = 120;
// The fade of the full bar.
const FADE_MILLISECONDS = 300;
const fade = keyframes`to { opacity: 0; }`;
// A navigation that never ends (an error, a download) doesn't keep the bar.
const GIVE_UP_MILLISECONDS = 15_000;

function currentUrl(): string {
  return `${globalThis.location.pathname}${globalThis.location.search}`;
}

function urlOf(target: string): string {
  const url = new URL(target, globalThis.location.href);
  return `${url.pathname}${url.search}`;
}

export function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done'>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const clear = (): void => {
      for (const timer of timers.current) clearTimeout(timer);
      timers.current = [];
    };
    const onStart = (event: Event): void => {
      const target = event instanceof CustomEvent ? String(event.detail) : '';
      if (target === '' || urlOf(target) === currentUrl()) return;
      clear();
      timers.current = [
        setTimeout(() => setPhase('loading'), SHOW_DELAY_MILLISECONDS),
        setTimeout(() => setPhase('idle'), GIVE_UP_MILLISECONDS),
      ];
    };
    globalThis.addEventListener(NAVIGATION_START_EVENT, onStart);
    return () => {
      globalThis.removeEventListener(NAVIGATION_START_EVENT, onStart);
      clear();
    };
  }, []);

  // The page of the new URL is there: the bar fills up and fades, or never shows.
  useEffect(() => {
    for (const timer of timers.current) clearTimeout(timer);
    timers.current = [];
    setPhase(current => (current === 'loading' ? 'done' : 'idle'));
    const timer = setTimeout(() => setPhase('idle'), FADE_MILLISECONDS);
    timers.current = [timer];
  }, [pathname, search]);

  if (phase === 'idle') return null;
  // While the server answers, the bar runs; once the page is there, it is full and fades.
  return (
    <LinearProgress
      variant={phase === 'loading' ? 'indeterminate' : 'determinate'}
      value={100}
      aria-hidden="true"
      sx={{
        position: 'fixed',
        inset: '0 0 auto',
        zIndex: 'tooltip',
        height: 2,
        bgcolor: 'transparent',
        pointerEvents: 'none',
        ...(phase === 'done' && { animation: `${fade} ${FADE_MILLISECONDS}ms forwards` }),
      }}
    />
  );
}
