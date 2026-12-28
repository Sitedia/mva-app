/**
 * VIDEO-10, DEC-366: a video cited alone on its line in a chapter: the facade, its thumbnail served by the site, the
 * words of the link as its caption, and a player that starts at the moment of the link.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TextVideo } from './text-video';
import { inlinePlayerUrl, videoPlayerUrl } from './video-object';

const CAPTION = 'Crash tests de camping-cars filmés de l’intérieur, vidéo de la chaîne Fuel Factor';

describe('a video cited in the text (VIDEO-10)', () => {
  it('VIDEO-10: shows the facade with the thumbnail of the site and the words of the link as its caption', () => {
    const html = renderToStaticMarkup(
      createElement(TextVideo, { video: { id: 'Or6_82bx_qc', start: 163 }, caption: CAPTION }),
    );
    expect(html).toContain('<figure');
    expect(html).toContain('src="/images/video/Or6_82bx_qc"');
    expect(html).toContain(`alt="${CAPTION}"`);
    expect(html).toContain('<figcaption class="');
    expect(html).toContain(`${CAPTION}</figcaption>`);
    expect(html).not.toContain('<iframe');
    expect(html).not.toContain('application/ld+json');
  });

  it('VIDEO-10, VIDEO-11: the player starts muted and inline at the moment of the link, from the start without one', () => {
    expect(inlinePlayerUrl('Or6_82bx_qc', 163)).toBe(
      'https://www.youtube-nocookie.com/embed/Or6_82bx_qc?autoplay=1&mute=1&playsinline=1&rel=0&start=163',
    );
    expect(inlinePlayerUrl('Or6_82bx_qc')).toBe(
      'https://www.youtube-nocookie.com/embed/Or6_82bx_qc?autoplay=1&mute=1&playsinline=1&rel=0',
    );
  });

  it('VIDEO-02, VIDEO-11: the video of the page keeps its player, with the sound', () => {
    expect(videoPlayerUrl('q3rjOtfCtO4')).toBe(
      'https://www.youtube-nocookie.com/embed/q3rjOtfCtO4?autoplay=1&playsinline=1&rel=0',
    );
  });
});
