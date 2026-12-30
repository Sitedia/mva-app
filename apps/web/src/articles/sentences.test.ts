import { describe, expect, it } from 'vitest';
import { sentencesOf } from './sentences';

describe('sentencesOf (PAGE-13)', () => {
  it('puts each sentence apart, and cuts neither a number nor a question from its answer sign', () => {
    expect(
      sentencesOf('Comptez 1,90 m à plat. Trop court ? Baissez le siège.\n\nPuis mesurez.', 'fr'),
    ).toEqual(['Comptez 1,90 m à plat.', 'Trop court ?', 'Baissez le siège.', 'Puis mesurez.']);
  });
});
