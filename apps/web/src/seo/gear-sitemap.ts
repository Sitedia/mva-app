/**
 * The showrooms and the list of the vehicle sheets in the sitemaps (SHOW-10, SEO-05, DEC-303): each page with its path in
 * every language of the whole site, for its `hreflang` links.
 */
import type { ContentLanguage } from '@mva/shared';
import { sectionPath, showroomPath } from '@/navigation/paths';
import type { TranslatedPagesByLanguage } from '@/backend/translated-pages';
import { contentPaths, translatedIn } from './alternates';
import type { SitemapPage } from './sitemap-page';

/** SHOW-12: the page of the test of a product, in the languages of its showroom. */
export type ProductSitemapItem = { code: string; showroom: string };

/** SHOW-10: the list of the showrooms, and each showroom; SHOW-12: then the page of each of their products. */
export function gearPages(
  showrooms: { code: string }[],
  language: ContentLanguage = 'fr',
  translated?: TranslatedPagesByLanguage,
  products: ProductSitemapItem[] = [],
): SitemapPage[] {
  return [
    {
      path: sectionPath(language, 'gear'),
      paths: contentPaths(other => sectionPath(other, 'gear')),
    },
    ...showrooms.map(showroom => ({
      path: showroomPath(showroom.code, language),
      paths: contentPaths(
        other => showroomPath(showroom.code, other),
        translatedIn(translated, 'showrooms', showroom.code),
      ),
    })),
    ...products.map(product => ({
      path: showroomPath(product.code, language),
      paths: contentPaths(
        other => showroomPath(product.code, other),
        translatedIn(translated, 'showrooms', product.showroom),
      ),
    })),
  ];
}

/** SEO-05: the hub of the vehicle sheets, dated by the latest of them. */
export function vehiclesPage(language: ContentLanguage, lastModified?: string): SitemapPage {
  return {
    path: sectionPath(language, 'vehicles'),
    paths: contentPaths(other => sectionPath(other, 'vehicles')),
    ...(lastModified && { lastModified }),
  };
}
