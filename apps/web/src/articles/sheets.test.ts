/** DEC-253: the number of a sheet of the path in its visible title. DEC-334: the sheets to read after a page. */
import { describe, expect, it } from 'vitest';
import type { ArticleItem } from '@mva/shared';
import {
  type SheetToRead,
  carsAround,
  sheetsAfterSheet,
  numberedTitle,
  sheetsAfterLesson,
  sheetsInOrder,
  sheetsOfPath,
} from './sheets';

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
    item('equipement-complet-road-trip', 36),
    item('s35', 35),
    item('s37', 37),
    item('s38', 38),
    item('s39', 39),
    item('s41', 41),
    item('hors', null),
  ];
  const codes = (reads: SheetToRead[]) =>
    sheetsOfPath(sheets, reads).map(sheet =>
      sheet.code === 'equipement-complet-road-trip' ? 'gear' : sheet.code,
    );

  it('gives the complete gear list after a sheet, then the next one and the previous one', () => {
    expect(codes(sheetsAfterSheet(2, 'b'))).toEqual(['gear', 'c', 'a']);
    expect(codes(sheetsAfterSheet(1, 'a'))).toEqual(['gear', 'b']);
    expect(codes(sheetsAfterSheet(38, 's38'))).toEqual(['gear', 's39', 's37']);
  });

  it('never gives the complete gear list under itself, nor twice', () => {
    expect(codes(sheetsAfterSheet(36, 'equipement-complet-road-trip'))).toEqual(['s37', 's35']);
    expect(codes(sheetsAfterSheet(37, 's37'))).toEqual(['gear', 's38']);
  });

  it('gives the sheet that a lesson deepens, then sheet 36, once', () => {
    expect(codes(sheetsAfterLesson(3))).toEqual(['c', 'gear']);
    expect(codes(sheetsAfterLesson(36))).toEqual(['gear']);
  });

  it('finds a sheet by its French code, whatever its rank, and a translated one by its source', () => {
    const translated = { ...item('full-gear', 40), source: 'equipement-complet-road-trip' };
    expect(sheetsOfPath([translated], ['equipement-complet-road-trip'])).toEqual([translated]);
  });

  it('keeps the order asked, without the models of car', () => {
    expect(codes([3, 1])).toEqual(['c', 'a']);
  });
});

describe('carsAround (DEC-399)', () => {
  const cars = ['renault-kangoo-2', 'audi-a4', 'dacia-duster-3', 'dacia-jogger'].map(code =>
    item(code, null, 'vehicle'),
  );
  const around = (code: string, list = cars) =>
    carsAround([item('sheet', 1), ...list], code, car => car.code).map(car => car.code);

  it('gives the cars before and after, the last one leading back to the first', () => {
    expect(around('dacia-duster-3')).toEqual(['audi-a4', 'dacia-jogger']);
    expect(around('audi-a4')).toEqual(['renault-kangoo-2', 'dacia-duster-3']);
    expect(around('renault-kangoo-2')).toEqual(['dacia-jogger', 'audi-a4']);
  });

  it('never gives the car itself, nor the same one twice', () => {
    expect(around('audi-a4', cars.slice(1, 2))).toEqual([]);
    expect(around('audi-a4', cars.slice(1, 3))).toEqual(['dacia-duster-3']);
    expect(around('unknown')).toEqual([]);
  });

  it('links every car of the site from one to the next', () => {
    const reached = ['audi-a4'];
    for (let index = 0; index < reached.length; index += 1) {
      reached.push(...around(reached[index] ?? '').filter(code => !reached.includes(code)));
    }
    expect(reached).toHaveLength(cars.length);
  });
});
