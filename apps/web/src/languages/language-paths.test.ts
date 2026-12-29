/**
 * TRANS-08, DEC-436: the addresses of the static pages in each language.
 */
import { FOREIGN_LANGUAGES } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messagesOf } from '@/messages/all';
import { staticPathOf } from './language-paths';

describe('staticPathOf', () => {
  it('gives the list of the sheets an address of its own in every language', () => {
    expect(staticPathOf('fr', 'sheets')).toBe('/fiches-pratiques');
    expect(staticPathOf('en', 'sheets')).toBe('/en/guides');
  });

  it.each(FOREIGN_LANGUAGES)('never gives two pages the same word (%s)', language => {
    const words = Object.values(messagesOf(language).slugs);
    expect(new Set(words).size).toBe(words.length);
  });
});
