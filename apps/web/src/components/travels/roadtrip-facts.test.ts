/**
 * RTRIP-01: the facts of a road trip: its period and its nights, those that it has (DEC-264: never its vehicle).
 */
import { describe, expect, it } from 'vitest';
import { roadtripFactList } from './roadtrip-facts';

describe('roadtripFactList (RTRIP-01, DEC-264)', () => {
  it('gives the period and the nights', () => {
    expect(roadtripFactList({ period: 'novembre 2026', nights: 1 })).toEqual([
      'novembre 2026',
      '1 nuit',
    ]);
    expect(roadtripFactList({ period: 'mars 2026', nights: 2 })).toEqual(['mars 2026', '2 nuits']);
  });

  it('leaves out the nights when the road trip lacks them', () => {
    expect(roadtripFactList({ period: 'été 2025', nights: null })).toEqual(['été 2025']);
  });
});
