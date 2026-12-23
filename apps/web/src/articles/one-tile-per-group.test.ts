/** TILE-05: one tile of a kit or of a product where a sheet has several in a row. */
import { describe, expect, it } from 'vitest';
import { oneTilePerGroup } from './one-tile-per-group';

describe('oneTilePerGroup (TILE-05)', () => {
  it('keeps the first tile of a group, in its own paragraphs or on lines that follow one another', () => {
    const text =
      'Un matelas.\n\n[Liste](kit:liste)\n\n[Matelas](produit:matelas)\n[Oreiller](produit:oreiller)\n\nLa suite.';
    expect(oneTilePerGroup(text)).toBe('Un matelas.\n\n[Liste](kit:liste)\n\nLa suite.');
  });

  it('keeps a tile after a text, and the links of a sentence', () => {
    const text =
      '[Matelas](produit:matelas)\n\nUn [lien](/fiche).\n\n[Oreiller](produit:oreiller)\n';
    expect(oneTilePerGroup(text)).toBe(
      '[Matelas](produit:matelas)\n\nUn [lien](/fiche).\n\n[Oreiller](produit:oreiller)',
    );
  });
});
