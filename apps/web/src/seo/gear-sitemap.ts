/**
 * The tests of the gear and the list of the vehicle sheets in the sitemaps (SHOW-10, SEO-05, DEC-303): each page with its path in
 * every language of the whole site, for its `hreflang` links.
 */
import type { ContentLanguage } from '@mva/shared';
import type { ProductPage } from '@/backend/showrooms';
import { productPath, sectionPath } from '@/navigation/paths';
import { contentPaths } from './alternates';
import type { SitemapPage } from './sitemap-page';

/** SECT-02, SHOW-12: the list of the gear, then the page of each product that has its test (DEC-449). */
export function gearPages(products: ProductPage[], language: ContentLanguage): SitemapPage[] {
  return [
    {
      path: sectionPath(language, 'gear'),
      paths: contentPaths(other => sectionPath(other, 'gear')),
    },
    ...products
      .filter(({ product }) => product.tests.length > 0)
      .map(({ product, languages }) => ({
        path: productPath(product.code, language),
        paths: contentPaths(
          other => productPath(product.code, other),
          other => languages.includes(other),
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
