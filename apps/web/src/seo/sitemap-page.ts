/**
 * A page of a sitemap (SEO-01, TRANS-10, DEC-303): its path, the date of its last change, its images, and its path in
 * each language where it exists (its `hreflang` links). The sitemap of each language, French included (DEC-304), writes
 * it as XML.
 */
import type { LanguagePaths } from './alternates';

export type SitemapPage = {
  path: string;
  paths?: LanguagePaths;
  lastModified?: string;
  /** The addresses of its images, whole (with the site). */
  images?: string[];
};

/** The latest date of some items, for the date of the page that lists them. */
export function latestDate(items: { updatedOn: string }[]): string | undefined {
  let latest: string | undefined;
  for (const item of items) {
    if (!latest || item.updatedOn > latest) latest = item.updatedOn;
  }
  return latest;
}
