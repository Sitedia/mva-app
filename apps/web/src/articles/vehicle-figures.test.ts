/** SEO-09 (DEC-353): the line of the figures of a car on its card of `/vehicules`. */
import type { VehicleFigures } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messagesOf } from '@/messages/all';
import { vehicleFigureList } from './vehicle-figures';

const french = messagesOf('fr').vehicles;
const english = messagesOf('en').vehicles;

function figures(values: Partial<VehicleFigures>): VehicleFigures {
  return {
    brand: null,
    bedLengthMin: null,
    bedLengthMax: null,
    headroom: null,
    wheelArchWidth: null,
    length: null,
    bootVolume: null,
    bootDepth: null,
    seats: null,
    removableRearSeats: null,
    generations: [],
    ...values,
  };
}

describe('vehicleFigureList', () => {
  it('SEO-09: says the range of the bed and the seats', () => {
    const line = vehicleFigureList(
      figures({ bedLengthMin: 1.75, bedLengthMax: 1.9, seats: 5 }),
      french,
      'fr-FR',
    );
    expect(line).toEqual(['Couchage 1,75 à 1,90 m', '5 places']);
  });

  it('SEO-09: says one length when both are equal or one is missing', () => {
    expect(
      vehicleFigureList(figures({ bedLengthMin: 1.8, bedLengthMax: 1.8 }), french, 'fr-FR'),
    ).toEqual(['Couchage 1,80 m']);
    expect(vehicleFigureList(figures({ bedLengthMax: 1.8 }), french, 'fr-FR')).toEqual([
      'Couchage 1,80 m',
    ]);
  });

  it('DEC-431: says the depth of the boot, between the bed and the seats', () => {
    expect(
      vehicleFigureList(figures({ bedLengthMax: 1.8, bootDepth: 0.98, seats: 5 }), french, 'fr-FR'),
    ).toEqual(['Couchage 1,80 m', 'Profondeur du coffre 0,98 m', '5 places']);
    expect(vehicleFigureList(figures({ bootDepth: 0.98 }), english, 'en-GB')).toEqual([
      'Boot depth 0.98 m',
    ]);
  });

  it('SEO-09: writes the numbers of the language of the page', () => {
    expect(
      vehicleFigureList(figures({ bedLengthMin: 1.75, bedLengthMax: 1.9 }), english, 'en-GB'),
    ).toEqual(['Bed 1.75 to 1.90 m']);
  });

  it('SEO-09: never guesses a figure', () => {
    expect(vehicleFigureList(figures({ seats: 5 }), french, 'fr-FR')).toEqual(['5 places']);
    expect(vehicleFigureList(figures({ headroom: 1.1 }), french, 'fr-FR')).toEqual([]);
    expect(vehicleFigureList(null, french, 'fr-FR')).toEqual([]);
  });
});
