'use client';
/**
 * PANO-06, GAL-07: the windows of the photos (the photo at 360 degrees, the slideshow) take the whole screen of the
 * browser, without its bar nor the one of the phone, where the browser grants it: Safari on an iPhone refuses, and the
 * window over the page stays. No permission is asked: the browser grants it to a gesture of the reader.
 */
import { useEffect } from 'react';

/** Called in the click itself, before any wait: later, the browser no longer counts it as a gesture. */
export async function enterFullScreen(): Promise<void> {
  const root = document.documentElement;
  if (!('requestFullscreen' in root)) return;
  try {
    await root.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    // Refused: the window over the page is enough.
  }
}

export async function leaveFullScreen(): Promise<void> {
  if (!document.fullscreenElement) return;
  try {
    await document.exitFullscreen();
  } catch {
    // Already left.
  }
}

/** The browser leaves the full screen with Escape or the gesture back, before the window hears it: it closes too. */
export function useClosedWithFullScreen(isOpen: boolean, close: () => void): void {
  useEffect(() => {
    if (!isOpen) return;
    const leave = () => {
      if (!document.fullscreenElement) close();
    };
    document.addEventListener('fullscreenchange', leave);
    return () => document.removeEventListener('fullscreenchange', leave);
  }, [isOpen, close]);
}
