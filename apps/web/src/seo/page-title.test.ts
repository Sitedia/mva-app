/**
 * SEO-02, DEC-271: a long title of the corpus drops the name of the site rather than being cut by Google.
 */
import { describe, expect, it } from 'vitest';
import { pageTitle } from './page-title';

describe('pageTitle (DEC-271)', () => {
  it('keeps the name of the site after a short title', () => {
    expect(pageTitle('Le Dacia Jogger')).toBe('Le Dacia Jogger');
  });

  it('writes a long title alone', () => {
    const title = "L'installation du matelas dans une voiture, à plat";
    expect(pageTitle(title)).toEqual({ absolute: title });
  });
});
