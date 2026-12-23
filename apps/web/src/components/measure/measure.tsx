'use client';
/**
 * The measure of the audience (ANA-01): installs its listeners after the first render, and opens a page view at each
 * page, the first time its tab is visible (ANA-03); a change of route of Next.js closes the page view before it (its
 * last snapshot) and opens the next one, with the path before it. It then removes the code of a campaign `cf` from the
 * address (ANA-07), measured or not: a tab not yet seen keeps it. It draws nothing and never delays the render.
 */
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { withoutCampaignCode } from '@/measure/context';
import { onFirstSight } from '@/measure/first-sight';
import { startListening } from '@/measure/listeners';
import { closePageView, openPageView } from '@/measure/page-view';
import { replaceAddress } from '@/navigation/replace-address';

export function Measure() {
  const path = usePathname();
  const previousPath = useRef<string | null>(null);

  useEffect(() => startListening(), []);

  useEffect(() => {
    const before = previousPath.current;
    previousPath.current = path;
    const giveUp = onFirstSight(() => {
      openPageView(before);
      removeCampaignCode();
    });
    return () => {
      giveUp();
      closePageView();
    };
  }, [path]);

  return null;
}

function removeCampaignCode(): void {
  const search = withoutCampaignCode(location.search);
  if (search === location.search) return;
  replaceAddress(location.pathname + search + location.hash);
}
