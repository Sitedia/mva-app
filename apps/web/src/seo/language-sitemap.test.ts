/**
 * TRANS-10, DEC-299: the sitemap of a language lists its home page, its static pages, and its sheets, with their
 * equivalents. DEC-303: a full language lists all its pages.
 */
import type { PhotoItem, RoadtripItem, TranslationItem } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { languageSitemap, sitemapIndexXml, type LanguageContent } from './language-sitemap';

const SITE = 'https://ma-voiture-amenagee.fr';

const image = (name: string) =>
  `<image:image><image:loc>${SITE}/images/photos/roadtrip-1-lourdes/${name}.webp</image:loc></image:image>`;

const photo = (name: string, caution: PhotoItem['caution'] = null) =>
  ({
    name,
    path: `photos/roadtrip-1-lourdes/${name}.webp`,
    roadtrip: 'roadtrip-1-lourdes',
    caution,
  }) as PhotoItem;
describe('languageSitemap (TRANS-10)', () => {
  it('lists the pages of the language with their hreflang links', () => {
    const translations = [
      { language: 'en', code: 'the-mattress', source: 'matelas', updatedOn: '2026-12-07' },
      { language: 'de', code: 'die-matratze', source: 'matelas', updatedOn: '2026-12-07' },
    ] as TranslationItem[];
    const xml = languageSitemap(SITE, 'en', translations);
    expect(xml).toContain(`<loc>${SITE}/en</loc>`);
    expect(xml).toContain(`<loc>${SITE}/en/chat-with-leo</loc>`);
    expect(xml).toContain(`<loc>${SITE}/en/the-mattress</loc><lastmod>2026-12-07</lastmod>`);
    expect(xml).toContain(`hreflang="de" href="${SITE}/de/die-matratze"`);
    expect(xml).toContain(`hreflang="x-default" href="${SITE}/guides-pratiques/matelas"`);
    expect(xml).not.toContain('die-matratze</loc>');
  });

  it('lists the stages of the path that hold sheets, linked to the same stage in French (DEC-326)', () => {
    const sheet = { language: 'en', code: 'the-mattress', source: 'matelas', order: 17 };
    const stage = { stage: 'dormir', stageName: 'Sleep' };
    const xml = languageSitemap(SITE, 'en', [{ ...sheet, ...stage }] as TranslationItem[]);
    expect(xml).toContain(`<loc>${SITE}/en?etape=dormir</loc>`);
    expect(xml).toContain(`hreflang="fr" href="${SITE}/?etape=dormir"`);
  });

  it('lists the home page and the static pages of a language without any translation yet', () => {
    const xml = languageSitemap(SITE, 'pl', []);
    expect(xml.match(/<url>/g)).toHaveLength(10);
    // LIST-01, DEC-436.
    expect(xml).toContain(`<loc>${SITE}/pl/poradniki</loc>`);
    // CHECK-01, DEC-418.
    expect(xml).toContain(`<loc>${SITE}/pl/sprawdz-zabudowe</loc>`);
    // AUTH-01, DEC-380: the pages of the author, in the language.
    expect(xml).toContain(`<loc>${SITE}/pl/architekt-ai</loc>`);
  });
});

describe('sitemapIndexXml (DEC-304)', () => {
  it('lists the sitemap of each language, the French one first, under /fr', () => {
    const locations = [...sitemapIndexXml(SITE).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      match => match[1],
    );
    expect(locations).toEqual(
      ['fr', 'en', 'de', 'es', 'it', 'nl', 'pl', 'pt'].map(
        language => `${SITE}/${language}/sitemap.xml`,
      ),
    );
    expect(sitemapIndexXml(SITE)).toContain('<sitemapindex ');
  });
});

describe('languageSitemap of a full language (DEC-303)', () => {
  const translations = [
    {
      language: 'en',
      code: 'the-mattress',
      source: 'matelas',
      updatedOn: '2026-12-07',
      contentType: 'guide',
      photo: null,
      photos: [],
      image: null,
    },
    {
      language: 'en',
      code: 'dacia-duster-3',
      source: 'dacia-duster-3',
      updatedOn: '2026-12-08',
      contentType: 'vehicle',
      photo: 'duster-neige',
      photos: [],
      image: null,
    },
  ] as unknown as TranslationItem[];
  const content: LanguageContent = {
    language: 'en',
    documents: [
      {
        code: 'panoramic-roof',
        updatedOn: '2026-12-01',
        slugs: { fr: 'toit-panoramique', en: 'panoramic-roof' },
      },
    ],
    roadtrips: [{ code: 'roadtrip-1-lourdes' }] as RoadtripItem[],
    photos: [photo('duster-neige'), photo('rechaud', { subject: 'Stove', article: 'rechaud' })],
    showrooms: [{ code: 'amazon' }],
    // DEC-310: every page here exists in English, none yet in Spanish.
    translated: {
      en: {
        roadtrips: new Set(['roadtrip-1-lourdes']),
        photos: new Set(['duster-neige', 'rechaud']),
        showrooms: new Set(['amazon']),
      },
      es: { roadtrips: new Set(), photos: new Set(), showrooms: new Set() },
      de: { roadtrips: new Set(), photos: new Set(), showrooms: new Set() },
      it: { roadtrips: new Set(), photos: new Set(), showrooms: new Set() },
      nl: { roadtrips: new Set(), photos: new Set(), showrooms: new Set() },
      pl: { roadtrips: new Set(), photos: new Set(), showrooms: new Set() },
      pt: { roadtrips: new Set(), photos: new Set(), showrooms: new Set() },
    },
  };
  const xml = languageSitemap(SITE, 'en', translations, content);

  it('DEC-310: gives no Spanish alternate to a page that Spanish has not yet', () => {
    const document = xml.split('<url>').find(url => url.includes('/en/knowledge/panoramic-roof<'));
    expect(document).toContain('hreflang="en"');
    expect(document).not.toContain('hreflang="es"');
  });

  it('lists the English pages of every section, each with its French page', () => {
    for (const path of [
      '/en/vehicles',
      '/en/knowledge',
      '/en/knowledge/panoramic-roof',
      '/en/road-trips',
      '/en/road-trips/roadtrip-1-lourdes',
      '/en/photos/duster-neige',
      '/en/photos/rechaud',
      '/en/gear',
      '/en/gear/amazon',
    ]) {
      expect(xml).toContain(`<loc>${SITE}${path}</loc>`);
    }
    expect(xml).toContain(`hreflang="fr" href="${SITE}/savoir/toit-panoramique"`);
    expect(xml).toContain(`hreflang="fr" href="${SITE}/road-trips/roadtrip-1-lourdes"`);
    expect(xml).toContain(`hreflang="x-default" href="${SITE}/vehicules"`);
  });

  it('dates the list of the vehicles by the latest vehicle sheet', () => {
    expect(xml).toContain(`<loc>${SITE}/en/vehicles</loc><lastmod>2026-12-08</lastmod>`);
  });

  it('gives the images of a road trip and of a sheet, never a photo not to reproduce with its road trip', () => {
    const roadtrip = xml.split('<url>').find(url => url.includes('/en/road-trips/roadtrip-1'));
    expect(roadtrip).toContain(image('duster-neige'));
    expect(roadtrip).not.toContain(image('rechaud'));
    const vehicle = xml.split('<url>').find(url => url.includes('/en/dacia-duster-3<'));
    expect(vehicle).toContain(image('duster-neige'));
    const page = xml.split('<url>').find(url => url.includes('/en/photos/rechaud<'));
    expect(page).toContain(image('rechaud'));
  });
});
