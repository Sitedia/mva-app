'use client';
/**
 * DEC-299: the layout of the site, rendered on the server in the language of the page, stays when the browser moves to
 * another page; a page of another language is therefore loaded whole. A click on a link to it loads it at once, and any
 * other move (the back button) reloads the page it lands on.
 */
import type { Language } from '@mva/shared';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { languageOfPath } from '@/languages/languages';

export function LanguageBoundary({ language }: { language: Language }) {
  const pathname = usePathname();

  useEffect(() => {
    if (languageOfPath(pathname) !== language) globalThis.location.reload();
  }, [pathname, language]);

  useEffect(() => {
    // In the capture, before the router of Next.js handles the click.
    function onClick(event: MouseEvent): void {
      const isPlain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey;
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!isPlain || !(anchor instanceof HTMLAnchorElement) || anchor.target === '_blank') return;
      const url = new URL(anchor.href);
      if (url.origin !== globalThis.location.origin || languageOfPath(url.pathname) === language)
        return;
      event.preventDefault();
      event.stopPropagation();
      globalThis.location.assign(url.href);
    }
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, true);
  }, [language]);

  return null;
}
