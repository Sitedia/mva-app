'use client';
/**
 * Registers the service worker without a cache (PWA-02), which makes the site installable from the menu of the browser,
 * and holds back the banner of the browser during the first visit (PWA-03, DEC-370): from the second one, the browser
 * offers the installation by itself. Nothing of the site invites to install it (DEC-330).
 */
import { useEffect } from 'react';
import { capturePostHogEvent } from '@/analytics/posthog';
import { isAgentTab, isWorkstation } from '@/measure/device';
import { storageOf } from '@/measure/send';
import { isReturningSession } from '@/pwa/install-offer';

async function register(): Promise<void> {
  try {
    await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
  } catch {
    // The site works without its service worker: only the installation is lost.
  }
}

export function ServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    void register();
  }, []);
  useEffect(() => {
    // The workstation and the tabs of an agent never see the offer, so that a test isn't disturbed.
    const session = storageOf('sessionStorage');
    const isOffered =
      isReturningSession(storageOf('localStorage'), session) &&
      !isWorkstation() &&
      !isAgentTab(location.search, session, navigator.webdriver);
    /** The event of Chrome and Edge, which TypeScript doesn't know. */
    type InstallPromptEvent = Event & {
      userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    };
    const onOffer = (event: InstallPromptEvent) => {
      if (!isOffered) {
        event.preventDefault();
        return;
      }
      void event.userChoice?.then(({ outcome }) =>
        capturePostHogEvent('app_install_prompt_answered', { outcome }),
      );
    };
    // ANA-11: an activation step of the AARRR metrics.
    const onInstalled = () => capturePostHogEvent('app_installed', {});
    globalThis.addEventListener('beforeinstallprompt', onOffer);
    globalThis.addEventListener('appinstalled', onInstalled);
    return () => {
      globalThis.removeEventListener('beforeinstallprompt', onOffer);
      globalThis.removeEventListener('appinstalled', onInstalled);
    };
  }, []);
  return null;
}
