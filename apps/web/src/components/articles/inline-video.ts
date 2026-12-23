/**
 * VIDEO-11, DEC-367: when a video cited in the text plays by itself, and the connection warmed before it.
 */
import { videoEmbedUrl } from './video-object';

/** The origin of the player: the only one the page warms, the only frame of YouTube the CSP allows (VIDEO-02). */
export const PLAYER_ORIGIN = new URL(videoEmbedUrl('x')).origin;

/**
 * The player loads by itself when the video comes into view only for a reader who accepted the cookies: a player
 * started without a click lets YouTube keep data in the browser. Never under `prefers-reduced-motion: reduce`.
 */
export function shouldPlayOnArrival(situation: {
  isAccepted: boolean;
  isReducedMotion: boolean;
}): boolean {
  return situation.isAccepted && !situation.isReducedMotion;
}

/** Adds `<link rel="preconnect">` to the player, once per page, however many videos the page cites. */
export function warmPlayerConnection(page: Document): void {
  // eslint-disable-next-line unicorn/require-css-escape -- the origin is a constant of this file.
  if (page.head.querySelector(`link[rel="preconnect"][href="${PLAYER_ORIGIN}"]`)) return;
  const link = page.createElement('link');
  link.rel = 'preconnect';
  link.href = PLAYER_ORIGIN;
  page.head.append(link);
}
