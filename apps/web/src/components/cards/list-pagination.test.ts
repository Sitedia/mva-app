/**
 * DOC-10, SEO-05, DEC-332: the pagination links only to pages that exist. A disabled arrow has no link.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ListPagination } from './list-pagination';

const linksOf = (page: number, isByPath = true) =>
  [
    ...renderToStaticMarkup(
      createElement(ListPagination, { page, lastPage: 3, path: '/savoir', byPath: isByPath }),
    ).matchAll(/href="([^"]*)"/g),
  ].map(match => match[1]);

describe('ListPagination (DOC-10, DEC-332)', () => {
  it('has no link to the page 0 on the first page', () => {
    expect(linksOf(1)).toEqual(['/savoir', '/savoir/page/2', '/savoir/page/3', '/savoir/page/2']);
    expect(linksOf(1, false)).not.toContain('/savoir?page=0');
  });

  it('has no link past the last page', () => {
    expect(linksOf(3)).toEqual(['/savoir/page/2', '/savoir', '/savoir/page/2', '/savoir/page/3']);
  });

  it('keeps both arrows on a page in the middle', () => {
    expect(linksOf(2)).toEqual([
      '/savoir',
      '/savoir',
      '/savoir/page/2',
      '/savoir/page/3',
      '/savoir/page/3',
    ]);
  });
});
