/**
 * The chat and the other assistants read the words of a video cited in a chapter, never its link (VIDEO-10, DEC-366),
 * and the text of a box without its marker (PAGE-10, DEC-412).
 */
import { describe, expect, it } from 'vitest';
import { plainChapter } from '../src/articles/plain-chapter.js';

describe('plainChapter', () => {
  it('keeps the words of a video link and the other links as they are', () => {
    const text = [
      'Un caisson qui part en avant.',
      '[Crash tests filmés de l’intérieur](video:Or6_82bx_qc?t=156)',
      'Voir [le matelas](produit:matelas) et [la fiche](/dormir-dans-sa-voiture).',
    ].join('\n');
    expect(plainChapter(text)).toBe(
      [
        'Un caisson qui part en avant.',
        'Crash tests filmés de l’intérieur',
        'Voir [le matelas](produit:matelas) et [la fiche](/dormir-dans-sa-voiture).',
      ].join('\n'),
    );
  });

  it('leaves the marker of a box out (PAGE-10)', () => {
    expect(
      plainChapter('Un lit.\n\n> [!TIP]\n> **Les atouts**\n\n> [!CAUTION]\n> - Une planche'),
    ).toBe('Un lit.\n\n> **Les atouts**\n\n> - Une planche');
    expect(plainChapter('> [!VIDEO]\n> **Un lit**')).toBe('> **Un lit**');
  });
});
