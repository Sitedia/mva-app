/**
 * TRANS-09, DEC-299: the `hreflang` links of a page, the French page being the default one.
 */
import type { TranslationItem } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import {
  alternatesOf,
  contentPaths,
  homePaths,
  hreflangsOf,
  sheetPaths,
  staticPaths,
} from './alternates';
import { documentPath } from '@/navigation/paths';

function translation(language: TranslationItem['language'], code: string, source: string) {
  return { language, code, source } as TranslationItem;
}

describe('alternates (TRANS-09)', () => {
  it('links a sheet to its published translations only, with the French sheet as x-default', () => {
    const translations = [
      translation('en', 'sleeping-in-your-car', 'dormir-dans-sa-voiture'),
      translation('de', 'im-auto-schlafen', 'dormir-dans-sa-voiture'),
      translation('en', 'the-mattress', 'matelas'),
    ];
    const paths = sheetPaths('dormir-dans-sa-voiture', translations);
    expect(alternatesOf('/en/sleeping-in-your-car', paths)).toEqual({
      canonical: '/en/sleeping-in-your-car',
      languages: {
        fr: '/guides-pratiques/dormir-dans-sa-voiture',
        en: '/en/sleeping-in-your-car',
        de: '/de/im-auto-schlafen',
        'x-default': '/guides-pratiques/dormir-dans-sa-voiture',
      },
    });
  });

  it('gives a page without a translation its canonical URL alone', () => {
    expect(alternatesOf('/guides-pratiques/matelas', sheetPaths('matelas', []))).toEqual({
      canonical: '/guides-pratiques/matelas',
    });
  });

  it('lists the home page and the static pages in every language, under their own slugs', () => {
    expect(homePaths()).toMatchObject({ fr: '/', en: '/en', pt: '/pt' });
    expect(staticPaths('about')).toMatchObject({
      fr: '/qui-suis-je',
      en: '/en/about',
      de: '/de/ueber-mich',
      pl: '/pl/o-mnie',
    });
    expect(hreflangsOf(staticPaths('privacy'), 'https://ma-voiture-amenagee.fr')).toMatchObject({
      es: 'https://ma-voiture-amenagee.fr/es/privacidad',
      'x-default': 'https://ma-voiture-amenagee.fr/confidentialite',
    });
  });
});

describe('contentPaths (DEC-303)', () => {
  it('links a document to its English page, with the French page as x-default', () => {
    const paths = contentPaths(
      language => documentPath('toit-panoramique', language),
      language => language === 'en',
    );
    expect(alternatesOf('/en/knowledge/toit-panoramique', paths)).toEqual({
      canonical: '/en/knowledge/toit-panoramique',
      languages: {
        fr: '/savoir/toit-panoramique',
        en: '/en/knowledge/toit-panoramique',
        'x-default': '/savoir/toit-panoramique',
      },
    });
  });

  it('DEC-310: links a page translated in every full language to each of them', () => {
    const paths = contentPaths(language => documentPath('toit-panoramique', language));
    expect(paths).toEqual({
      fr: '/savoir/toit-panoramique',
      en: '/en/knowledge/toit-panoramique',
      es: '/es/conocimientos/toit-panoramique',
      de: '/de/wissen/toit-panoramique',
      it: '/it/conoscenze/toit-panoramique',
      nl: '/nl/kennis/toit-panoramique',
      pl: '/pl/wiedza/toit-panoramique',
      pt: '/pt/conhecimentos/toit-panoramique',
    });
  });
});
