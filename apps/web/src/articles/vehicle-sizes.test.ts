/** DEC-373, DEC-387: the blocks of the sizes of a vehicle sheet never show a size that isn't measured. */
import type { BedLayout, VehicleSizes } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messages } from '@/messages/fr';
import { blocksOf, cellNotes, columnName, setupName, sizeText } from './vehicle-sizes';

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
    expect(columnName(before, null, { text, car: 'Duster 3' })).toBe('Duster 3');
    expect(columnName(bridge, null, { text, car: 'Duster 3' })).toBe('Mesure');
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

  it('names the sources of a size (DEC-416)', () => {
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
