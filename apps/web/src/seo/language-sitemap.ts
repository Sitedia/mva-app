/**
 * TRANS-10, DEC-299: the sitemap of a language, `/<language>/sitemap.xml`: its home page, its static pages, and
 * its stages (DEC-326), and its translated sheets, each with its `hreflang` links to its equivalents. DEC-303: in a language where the whole site is
 * translated, also its vehicles, its base de connaissances, its road trips and its photos, its gear, and the images
 * of its sheets, its road trips and its photos, as the French sitemap has them. DEC-304: the French sitemap,
 * `/fr/sitemap.xml`, is written the same way, and `/sitemap.xml` is the index of the eight.
 */
import {
  LANGUAGES,
  type DocumentDate,
  type ForeignLanguage,
  type FullLanguage,
  type ListPhotosAnswer,
  type RoadtripItem,
  type TranslationItem,
} from '@mva/shared';
import { stagesOf } from '@/articles/stages';
import type { ProductPage } from '@/backend/showrooms';
import type { TranslatedPagesByLanguage } from '@/backend/translated-pages';
import {
  AUTHOR_PAGES,
  STATIC_PAGES,
  staticPathOf,
  translationPath,
  type StaticPage,
} from '@/languages/language-paths';
import { homePathOf } from '@/languages/languages';
import { stagePath } from '@/navigation/paths';
import { homePaths, hreflangsOf, sheetPaths, stagePaths, staticPaths } from './alternates';
import { documentPages } from './document-sitemap';
import { gearPages, vehiclesPage } from './gear-sitemap';
import { latestDate, type SitemapPage } from './sitemap-page';
import { articleImages } from './sitemap-images';
import { travelPages } from './travel-sitemap';

/** DEC-303: what a full language adds to its sitemap, read in that language. */
export type LanguageContent = {
  language: FullLanguage;
  documents: DocumentDate[];
  roadtrips: RoadtripItem[];
  /** The photos, those not to reproduce included: they have their page. */
  photos: ListPhotosAnswer['items'];
  /** SHOW-12: the products of the list of the gear. */
  products: ProductPage[];
  /** DEC-310: the pages of each full language, for the `hreflang` links. */
  translated?: TranslatedPagesByLanguage;
};

/** GLIST-02, DEC-452: « Ma liste » and the pages of the author are out of the index, so out of the sitemap. */
const UNINDEXED_PAGES = new Set<StaticPage>(['gearList', ...AUTHOR_PAGES]);

export function languageSitemap(
  siteUrl: string,
  language: ForeignLanguage,
  translations: TranslationItem[],
  content?: LanguageContent,
): string {
  const sheets = translations.filter(item => item.language === language);
  const pages: SitemapPage[] = [
    { path: homePathOf(language), paths: homePaths() },
    ...STATIC_PAGES.filter(page => !UNINDEXED_PAGES.has(page)).map(page => ({
      path: staticPathOf(language, page),
      paths: staticPaths(page),
    })),
    ...stagesOf(sheets.filter(item => item.order !== null)).map(stage => ({
      path: stagePath(stage.code, language),
      paths: stagePaths(stage.code),
    })),
    ...sheetPages(siteUrl, sheets, translations, content),
    ...(content ? contentPages(siteUrl, sheets, content) : []),
  ];
  return sitemapXml(siteUrl, pages);
}

/** The XML of the sitemap of a language, the French one included (DEC-304). */
export function sitemapXml(siteUrl: string, pages: SitemapPage[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...pages.map(page => urlOf(siteUrl, page)),
    '</urlset>',
    '',
  ].join('\n');
}

/** DEC-304: `/sitemap.xml`, the index of the sitemaps, one for each language, French first. */
export function sitemapIndexXml(siteUrl: string): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...LANGUAGES.map(
      language =>
        `<sitemap><loc>${escapeXml(`${siteUrl}/${language}/sitemap.xml`)}</loc></sitemap>`,
    ),
    '</sitemapindex>',
    '',
  ].join('\n');
}

/** A translated sheet, with its images when the language has its photos (DEC-303, PHOTO-05). */
function sheetPages(
  siteUrl: string,
  sheets: TranslationItem[],
  translations: TranslationItem[],
  content?: LanguageContent,
): SitemapPage[] {
  // TRAV-09: a photo not to reproduce is never an image of a sheet.
  const photos = new Map(
    (content?.photos ?? []).filter(photo => !photo.caution).map(photo => [photo.name, photo]),
  );
  return sheets.map(item => ({
    path: translationPath(item.language, item.code),
    paths: sheetPaths(item.source, translations),
    lastModified: item.updatedOn,
    ...(content && { images: articleImages(item, photos, siteUrl) }),
  }));
}

function contentPages(
  siteUrl: string,
  sheets: TranslationItem[],
  content: LanguageContent,
): SitemapPage[] {
  const { language } = content;
  const vehicles = sheets.filter(item => item.contentType === 'vehicle');
  return [
    vehiclesPage(language, latestDate(vehicles)),
    ...documentPages(content.documents, language),
    ...travelPages(siteUrl, content.roadtrips, content.photos, language, content.translated),
    ...gearPages(content.products, language),
  ];
}

function urlOf(siteUrl: string, page: SitemapPage): string {
  const links = Object.entries((page.paths && hreflangsOf(page.paths, siteUrl)) ?? {}).map(
    ([hreflang, href]) =>
      `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(href)}"/>`,
  );
  const lastModified = page.lastModified ? `<lastmod>${page.lastModified}</lastmod>` : '';
  const images = (page.images ?? []).map(
    image => `<image:image><image:loc>${escapeXml(image)}</image:loc></image:image>`,
  );
  return `<url><loc>${escapeXml(`${siteUrl}${page.path}`)}</loc>${lastModified}${links.join('')}${images.join('')}</url>`;
}

function escapeXml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
