/** PAGE-14, DEC-437: which pages have a table of contents, and what it links to. */
import { describe, expect, it } from 'vitest';
import type { ArticleChapter } from '@mva/shared';
import { tableOfContents } from './table-of-contents';

function chapters(count: number): ArticleChapter[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `chapitre-${index}`,
    title: `Chapitre ${index}`,
    content: 'Un texte.',
    blocks: [],
    chip: null,
  }));
}

describe('tableOfContents (PAGE-14)', () => {
  it('links to every chapter of a numbered sheet of 4 chapters, in their order', () => {
    expect(tableOfContents({ order: 12, chapters: chapters(4) })).toEqual([
      { id: 'chapitre-0', title: 'Chapitre 0' },
      { id: 'chapitre-1', title: 'Chapitre 1' },
      { id: 'chapitre-2', title: 'Chapitre 2' },
      { id: 'chapitre-3', title: 'Chapitre 3' },
    ]);
  });

  it('is empty for a sheet of 3 chapters, and for a model of car', () => {
    expect(tableOfContents({ order: 12, chapters: chapters(3) })).toEqual([]);
    expect(tableOfContents({ order: null, chapters: chapters(6) })).toEqual([]);
  });
});
