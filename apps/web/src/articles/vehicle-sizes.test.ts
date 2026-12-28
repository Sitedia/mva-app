/** DEC-373, DEC-387: the blocks of the sizes of a vehicle sheet never show a size that isn't measured. */
import type { BedLayout, StandardLayout, VehicleSizes } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messages } from '@/messages/fr';
import { blocksOf, cellNotes, setupName, sizeLines, sizeText, sourcesOf } from './vehicle-sizes';

const text = messages.vehicleSizes;
const measured = (min: number, max = min) => ({
  min,
  max,
  nature: 'auteur' as const,
  version: null,
  isConfirmed: true,
  isCaution: false,
  sources: [],
});

const bridge: BedLayout = {
  setup: 'pont',
  name: null,
  versions: [null],
  rows: [{ size: 'bedLength', cells: [measured(1.75)] }],
  drawing: { length: 1.75, footWidth: 1, headWidth: 1.25, headroom: 0.75 },
};

const lines = (from: VehicleSizes) =>
  sizeLines(from, { text, car: 'Duster 3' }).map(({ size, values }) => [
    size,
    values.map(({ cell, of }) => [cell.min, of]),
  ]);

describe('the sizes of a vehicle sheet (DEC-373, DEC-387)', () => {
  it('writes a size in the language of the page', () => {
    expect(sizeText(measured(1.8), 'bedLength', 'fr-FR', text.range)).toBe('1,80 m');
    expect(sizeText(measured(0.75, 0.8), 'headroom', 'fr-FR', text.range)).toBe('0,75 à 0,80 m');
    expect(sizeText(measured(430), 'bootVolume', 'en-GB', text.range)).toBe('430 L');
  });

  it('reads the one table of a sheet published before as its common sizes', () => {
    const before: VehicleSizes = {
      versions: [null, 'Pack Sleep'],
      rows: [{ size: 'bedLength', cells: [measured(1.8), measured(1.9)] }],
      mattress: null,
    };
    expect(blocksOf(before)).toEqual({ configurations: [], common: before, layouts: [] });
    const sizes = { configurations: [bridge], common: null, layouts: [] };
    expect(blocksOf(sizes)).toEqual(sizes);
  });

  it('keeps in the one table what belongs to no bed, in the same order, with every source under it (DEC-419)', () => {
    const kit = {
      ...bridge,
      setup: 'kit' as const,
      name: 'Pack Sleep',
      rows: [{ size: 'headroom' as const, cells: [{ ...measured(0.6), sources: ['Cédric'] }] }],
    };
    const common = {
      versions: [null],
      rows: [
        { size: 'bootVolume' as const, cells: [{ ...measured(430), sources: ['Dacia'] }] },
        { size: 'headroom' as const, cells: [{ ...measured(0.75), sources: ['Cédric'] }] },
      ],
    };
    const bed: StandardLayout = {
      layout: 'deux-places-arriere',
      variant: 'pont',
      status: 'juste',
      lesson: null,
      mattresses: [],
      gear: [],
      checks: [],
    };
    const sizes = { configurations: [bridge, kit], common, layouts: [bed] };
    expect(lines(sizes)).toEqual([
      ['headroom', [[0.75, '']]],
      ['bootVolume', [[430, '']]],
    ]);
    expect(sourcesOf(sizes)).toEqual(['Dacia', 'Cédric']);
    const height = (value: number): StandardLayout => ({
      ...bed,
      checks: [
        { criterion: 'headroom', status: 'juste', value, note: null, versions: [], minimum: null },
      ],
    });
    // The height above a kit is not the one above the bench: each is in the drawer of its bed.
    expect(lines({ ...sizes, layouts: [height(0.75), height(0.6)] })).toEqual([
      ['bootVolume', [[430, '']]],
    ]);
    const without = { ...sizes, layouts: [{ ...bed, status: 'impossible' as const }] };
    expect(lines(without)).toEqual([
      ['bedLength', [[1.75, 'Banquette rabattue et pont de siège']]],
      [
        'headroom',
        [
          [0.75, ''],
          [0.6, 'Kit du constructeur (Pack Sleep)'],
        ],
      ],
      ['bootVolume', [[430, '']]],
    ]);
  });

  it('says the version of a size, and when its setup is not to be copied', () => {
    expect(cellNotes(measured(1.75), text)).toBe('');
    const risky = {
      ...measured(2.05),
      version: 'Pack Sleep',
      isCaution: true,
    };
    expect(cellNotes(risky, text)).toBe(
      'Pack Sleep, lit posé sur une planche, un projectile lors d’un choc : à ne pas reproduire',
    );
  });

  it('names the sources of a size (DEC-419)', () => {
    expect(text.sources(['ADAC'])).toBe('Source : ADAC');
    expect(text.sources(['ADAC', 'km77'])).toBe('Sources : ADAC, km77');
  });

  it('names a setup with its version or its kit', () => {
    expect(setupName(bridge, text)).toBe('Banquette rabattue et pont de siège');
    expect(setupName({ ...bridge, setup: 'kit', name: 'Pack Sleep' }, text)).toBe(
      'Kit du constructeur (Pack Sleep)',
    );
  });
});
