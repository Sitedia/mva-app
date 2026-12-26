/**
 * DOC-13: the base documentaire in the sitemap: its list, its numbered pages, and its indexable documents with the date
 * of their last change. DEC-303: the same pages in English, each with its `hreflang` links.
 */
import { describe, expect, it } from 'vitest';
import { documentPages } from './document-sitemap';
import { sitemapXml } from './language-sitemap';

const SITE = 'https://ma-voiture-amenagee.fr';

function documents(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    code: `document-${index}`,
    updatedOn: '2026-11-27T10:00:00.000Z',
    slugs: {},
  }));
}

describe('documentPages (DOC-13)', () => {
  it('lists /savoir, its numbered pages, and every document with its date', () => {
    const pages = documentPages(documents(25));
    expect(pages.slice(0, 2).map(page => [page.path, page.lastModified])).toEqual([
      ['/savoir', '2026-11-27T10:00:00.000Z'],
      ['/savoir/page/2', '2026-11-27T10:00:00.000Z'],
    ]);
    expect(pages).toHaveLength(27);
    expect(pages[2]).toMatchObject({
      path: '/savoir/document-0',
      lastModified: '2026-11-27T10:00:00.000Z',
    });
  });

  it('STUDY-01: lists the case studies in their own section, after their list', () => {
    const study = { code: 'etude-lea-duster', updatedOn: '2026-12-26T10:00:00.000Z', slugs: {} };
    const paths = documentPages([...documents(1), study]).map(page => page.path);
    expect(paths).toEqual([
      '/savoir',
      '/etudes-de-cas',
      '/savoir/document-0',
      '/etudes-de-cas/lea-duster',
    ]);
  });

  it('keeps /savoir alone when no document is published', () => {
    expect(documentPages([]).map(page => page.path)).toEqual(['/savoir']);
  });
});

describe('documentPages in English (DEC-303)', () => {
  it('lists /en/knowledge, its numbered pages, and every document', () => {
    const paths = documentPages(documents(25), 'en').map(page => page.path);
    expect(paths.slice(0, 2)).toEqual(['/en/knowledge', '/en/knowledge/page/2']);
    expect(paths).toHaveLength(27);
    expect(paths[2]).toBe('/en/knowledge/document-0');
  });

  it('gives a document its page in each language where it exists, under its slug there (DEC-383)', () => {
    const [first, second] = documents(2);
    const slugs = { fr: 'document-0', en: 'english-slug' };
    const pages = documentPages([{ ...first!, slugs }, second!]);
    const urls = sitemapXml(SITE, pages).split('<url>');
    const translated = urls.find(url => url.includes(`<loc>${SITE}/savoir/document-0</loc>`));
    expect(translated).toContain(`hreflang="fr" href="${SITE}/savoir/document-0"`);
    expect(translated).toContain(`hreflang="en" href="${SITE}/en/knowledge/english-slug"`);
    expect(translated).toContain(`hreflang="x-default" href="${SITE}/savoir/document-0"`);
    expect(translated).not.toContain('hreflang="es"');
    expect(translated).not.toContain('hreflang="de"');
    expect(translated).not.toContain('hreflang="it"');
    expect(translated).not.toContain('hreflang="nl"');
    expect(translated).not.toContain('hreflang="pl"');
    expect(translated).not.toContain('hreflang="pt"');
    const french = urls.find(url => url.includes(`<loc>${SITE}/savoir/document-1</loc>`));
    expect(french).not.toContain('hreflang');
  });
});
