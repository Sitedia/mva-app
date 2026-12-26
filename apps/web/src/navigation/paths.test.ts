/**
 * LIST-02: the address of a category. DEC-303: the addresses of the sections in French and in a full language.
 */
import { describe, expect, it } from 'vitest';
import {
  categoryPath,
  documentPath,
  documentsPagePath,
  photoPagePath,
  roadtripPath,
  sectionPath,
  showroomPath,
  stagePath,
} from './paths';

describe('stagePath (DEC-244)', () => {
  it('filters the sheets of the home page on a stage of the path', () => {
    expect(stagePath('dormir')).toBe('/?etape=dormir');
  });
});

describe('categoryPath (DEC-244)', () => {
  it('leads a former category to the nearest stage of the path', () => {
    expect(categoryPath('couchage')).toBe('/?etape=dormir');
    expect(categoryPath('bivouac')).toBe('/?etape=partir');
    expect(categoryPath('vie-nomade')).toBe('/?etape=vivre-la-route');
  });

  it('leads an unknown category to the home page', () => {
    expect(categoryPath('inconnue')).toBe('/');
  });
});

describe('documentPath and documentsPagePath (DOC-10, DOC-11)', () => {
  it('gives a document its page under /savoir', () => {
    expect(documentPath('toit-panoramique')).toBe('/savoir/toit-panoramique');
  });

  it('gives a case study its page under /etudes-de-cas, without its prefix (STUDY-01)', () => {
    expect(documentPath('etude-lea-dacia-duster-2')).toBe('/etudes-de-cas/lea-dacia-duster-2');
    expect(documentsPagePath(2, 'etude')).toBe('/etudes-de-cas/page/2');
  });

  it('paginates by path, the first page being the list itself', () => {
    expect(documentsPagePath(1)).toBe('/savoir');
    expect(documentsPagePath(3)).toBe('/savoir/page/3');
  });

  it('DEC-287: gives the list of one kind its own path, paginated the same way', () => {
    expect(documentsPagePath(1, 'temoignages')).toBe('/savoir/type/temoignages');
    expect(documentsPagePath(2, 'vecus')).toBe('/savoir/type/vecus/page/2');
  });
});

describe('the sections of the whole site (DEC-303)', () => {
  it('keeps the French paths', () => {
    expect(sectionPath('fr', 'knowledge')).toBe('/savoir');
    expect(sectionPath('fr', 'roadtrips')).toBe('/road-trips');
    expect(sectionPath('fr', 'photos')).toBe('/photos');
    expect(sectionPath('fr', 'vehicles')).toBe('/vehicules');
    expect(sectionPath('fr', 'gear')).toBe('/tests-materiel');
    expect(roadtripPath('roadtrip-1-lourdes')).toBe('/road-trips/roadtrip-1-lourdes');
    expect(photoPagePath('duster-neige')).toBe('/photos/duster-neige');
    expect(showroomPath('amazon')).toBe('/tests-materiel/amazon');
  });

  it('gives the English pages the words of the English messages, and keeps the French codes', () => {
    expect(sectionPath('en', 'knowledge')).toBe('/en/knowledge');
    expect(sectionPath('en', 'roadtrips')).toBe('/en/road-trips');
    expect(sectionPath('en', 'vehicles')).toBe('/en/vehicles');
    expect(sectionPath('en', 'gear')).toBe('/en/gear');
    expect(documentPath('toit-panoramique', 'en')).toBe('/en/knowledge/toit-panoramique');
    expect(roadtripPath('roadtrip-1-lourdes', 'en')).toBe('/en/road-trips/roadtrip-1-lourdes');
    expect(photoPagePath('duster-neige', 'en')).toBe('/en/photos/duster-neige');
    expect(showroomPath('amazon', 'en')).toBe('/en/gear/amazon');
  });

  it('paginates the English list by path, with its kinds', () => {
    expect(documentsPagePath(1, undefined, 'en')).toBe('/en/knowledge');
    expect(documentsPagePath(3, undefined, 'en')).toBe('/en/knowledge/page/3');
    expect(documentsPagePath(1, 'temoignages', 'en')).toBe('/en/knowledge/type/temoignages');
    expect(documentsPagePath(2, 'vecus', 'en')).toBe('/en/knowledge/type/vecus/page/2');
  });
});
