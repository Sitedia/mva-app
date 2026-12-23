/**
 * DEC-303: the addresses under a section of the whole site in a full language, and the section that a slug names.
 */
import type { TranslationItem } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { sectionOf, sheetPath, sheetSlugsOf } from './language-paths';
import { detailCodeOf, knowledgeRouteOf } from './section-routes';

describe('sectionOf (DEC-303)', () => {
  it('names the sections by the words of the English messages', () => {
    expect(sectionOf('en', 'knowledge')).toBe('knowledge');
    expect(sectionOf('en', 'road-trips')).toBe('roadtrips');
    expect(sectionOf('en', 'vehicles')).toBe('vehicles');
    expect(sectionOf('en', 'gear')).toBe('gear');
    expect(sectionOf('en', 'photos')).toBe('photos');
  });

  it('names no section in a language that is not a full language, nor for a French word', () => {
    expect(sectionOf('de', 'knowledge')).toBeUndefined();
    expect(sectionOf('en', 'savoir')).toBeUndefined();
    expect(sectionOf('en', 'sleeping-in-your-car')).toBeUndefined();
  });
});

describe('knowledgeRouteOf (DEC-303)', () => {
  it('reads a document, and the pages of the list with their kinds', () => {
    expect(knowledgeRouteOf(['panoramic-roof'])).toEqual({
      type: 'document',
      code: 'panoramic-roof',
    });
    expect(knowledgeRouteOf(['page', '2'])).toEqual({ type: 'list', page: '2' });
    expect(knowledgeRouteOf(['type', 'vecus'])).toEqual({ type: 'list', kind: 'vecus' });
    expect(knowledgeRouteOf(['type', 'vecus', 'page', '3'])).toEqual({
      type: 'list',
      kind: 'vecus',
      page: '3',
    });
  });

  it('reads nothing from the other shapes of address', () => {
    expect(knowledgeRouteOf([])).toBeNull();
    expect(knowledgeRouteOf(['type', 'vecus', 'other', '3'])).toBeNull();
    expect(knowledgeRouteOf(['a', 'b', 'c'])).toBeNull();
  });
});

describe('detailCodeOf (DEC-303)', () => {
  it('reads one code after the word of a section, and nothing else', () => {
    expect(detailCodeOf(['roadtrip-1-lourdes'])).toBe('roadtrip-1-lourdes');
    expect(detailCodeOf([])).toBeNull();
    expect(detailCodeOf(['roadtrip-1-lourdes', 'more'])).toBeNull();
  });
});

describe('sheetPath (DEC-303)', () => {
  const translations = [
    { language: 'en', code: 'the-mattress', source: 'matelas' },
    { language: 'de', code: 'die-matratze', source: 'matelas' },
  ] as TranslationItem[];
  const slugs = sheetSlugsOf('en', translations);

  it('leads to the English sheet of a French code, else to the French sheet', () => {
    expect(sheetPath('en', 'matelas', slugs)).toBe('/en/the-mattress');
    expect(sheetPath('en', 'aeration', slugs)).toBe('/guides-pratiques/aeration');
  });

  it('keeps the French sheets in French', () => {
    expect(sheetPath('fr', 'matelas', slugs)).toBe('/guides-pratiques/matelas');
  });
});
