/**
 * « Mon matériel » and the list of the vehicle sheets in the sitemaps (SHOW-10, SEO-05, DEC-303): each page with its path in
 * every language of the whole site, for its `hreflang` links.
 */
import type { ContentLanguage } from '@mva/shared';
import { sectionPath } from '@/navigation/paths';
import { contentPaths } from './alternates';
import type { SitemapPage } from './sitemap-page';

/** SECT-02, DEC-448: « Mon matériel », one page. */
export function gearPage(language: ContentLanguage): SitemapPage {
  return {
    path: sectionPath(language, 'gear'),
    paths: contentPaths(other => sectionPath(other, 'gear')),
  };
}

/** SEO-05: the hub of the vehicle sheets, dated by the latest of them. */
export function vehiclesPage(language: ContentLanguage, lastModified?: string): SitemapPage {
  return {
    path: sectionPath(language, 'vehicles'),
    paths: contentPaths(other => sectionPath(other, 'vehicles')),
    ...(lastModified && { lastModified }),
  };
}
