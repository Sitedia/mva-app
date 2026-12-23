/**
 * VIDEO-10, DEC-366: the chat and the other assistants read the words of a video cited in a chapter, never its link.
 */
import { describe, expect, it } from 'vitest';
import { withoutVideoLinks } from '../src/articles/video-links.js';

describe('withoutVideoLinks (VIDEO-10, DEC-366)', () => {
  it('keeps the words of a video link and the other links as they are', () => {
    const text = [
      'Un caisson qui part en avant.',
      '[Crash tests filmés de l’intérieur](video:Or6_82bx_qc?t=156)',
      'Voir [le matelas](produit:matelas) et [la fiche](/dormir-dans-sa-voiture).',
    ].join('\n');
    expect(withoutVideoLinks(text)).toBe(
      [
        'Un caisson qui part en avant.',
        'Crash tests filmés de l’intérieur',
        'Voir [le matelas](produit:matelas) et [la fiche](/dormir-dans-sa-voiture).',
      ].join('\n'),
    );
  });
});
