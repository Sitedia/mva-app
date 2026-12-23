/** DEC-253: the number of a sheet of the path in its visible title. DEC-334: the sheets to read after a page. */
import { describe, expect, it } from 'vitest';
import type { ArticleItem } from '@mva/shared';
import { neighboursOf, numberedTitle, sheetsInOrder, sheetsOfPath } from './sheets';

function item(code: string, order: number | null, contentType = 'guide') {
  return { code, order, contentType } as ArticleItem;
}

describe('numberedTitle (DEC-253)', () => {
  it('puts the number of a sheet of the path before its title', () => {
    expect(numberedTitle("L'aération de la voiture la nuit, vitres entrouvertes", 17)).toBe(
      "17. L'aération de la voiture la nuit, vitres entrouvertes",
    );
  });

  it('keeps the title of an article out of the path', () => {
    expect(numberedTitle('Le Dacia Duster 3', null)).toBe('Le Dacia Duster 3');
  });
});

describe('sheetsInOrder (DEC-243)', () => {
  it('puts the sheets in the order of the path, the models of car out, an article without a rank last', () => {
    const sheets = [item('b', 2), item('none', null), item('duster', 1, 'vehicle'), item('a', 1)];
    expect(sheetsInOrder(sheets).map(sheet => sheet.code)).toEqual(['a', 'b', 'none']);
  });
});

describe('sheetsOfPath (DEC-334)', () => {
  const sheets = [
    item('c', 3),
    item('a', 1),
    item('duster', 1, 'vehicle'),
    item('b', 2),
    item('gear', 36),
    item('s35', 35),
    item('s37', 37),
    item('s38', 38),
    item('s39', 39),
    item('s41', 41),
    item('hors', null),
  ];
  const codes = (orders: number[]) => sheetsOfPath(sheets, orders).map(sheet => sheet.code);

  it('gives sheet 36 first, then the previous sheet and the next one', () => {
    expect(codes(neighboursOf(2))).toEqual(['gear', 'a', 'c']);
    expect(codes(neighboursOf(40))).toEqual(['gear', 's39', 's41']);
  });

  it('does not repeat sheet 36 on sheets 35, 36, or 37', () => {
    expect(codes(neighboursOf(35))).toEqual(['gear']);
    expect(codes(neighboursOf(36))).toEqual(['s35', 's37']);
    expect(codes(neighboursOf(37))).toEqual(['gear', 's38']);
  });

  it('gives sheet 36, then the only neighbour of the first sheet', () => {
    expect(codes(neighboursOf(1))).toEqual(['gear', 'b']);
  });

  it('keeps the order asked, without the models of car', () => {
    expect(codes([3, 1])).toEqual(['c', 'a']);
  });
});
