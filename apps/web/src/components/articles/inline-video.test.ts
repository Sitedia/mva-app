/** VIDEO-11, DEC-367: a video cited in the text plays by itself only after the consent, and warms its connection once. */
import { describe, expect, it } from 'vitest';
import { PLAYER_ORIGIN, shouldPlayOnArrival, warmPlayerConnection } from './inline-video';

/** A page reduced to its head, enough for `warmPlayerConnection`. */
function fakePage() {
  const links: { rel: string; href: string }[] = [];
  const page = {
    createElement: () => ({ rel: '', href: '' }),
    head: {
      append: (link: { rel: string; href: string }) => {
        links.push(link);
      },
      querySelector: (selector: string) =>
        links.find(link => selector === `link[rel="${link.rel}"][href="${link.href}"]`) ?? null,
    },
  };
  return { page: page as unknown as Document, links };
}

describe('a video cited in the text, on arrival (VIDEO-11)', () => {
  it('VIDEO-11: plays by itself for a reader who accepted the cookies', () => {
    expect(shouldPlayOnArrival({ isAccepted: true, isReducedMotion: false })).toBe(true);
  });

  it('VIDEO-11: waits for a click without the consent, or under reduced motion', () => {
    expect(shouldPlayOnArrival({ isAccepted: false, isReducedMotion: false })).toBe(false);
    expect(shouldPlayOnArrival({ isAccepted: true, isReducedMotion: true })).toBe(false);
  });

  it('VIDEO-11: preconnects to the player of youtube-nocookie.com, once per page', () => {
    const { page, links } = fakePage();
    warmPlayerConnection(page);
    warmPlayerConnection(page);
    expect(PLAYER_ORIGIN).toBe('https://www.youtube-nocookie.com');
    expect(links).toEqual([{ rel: 'preconnect', href: 'https://www.youtube-nocookie.com' }]);
  });
});
