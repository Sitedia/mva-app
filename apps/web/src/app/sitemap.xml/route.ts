/**
 * `/sitemap.xml` (SEO-01, DEC-304): the index of the sitemaps, one for each language, `/fr/sitemap.xml` first, then
 * `/<language>/sitemap.xml` for each other language; `robots.txt` gives it alone.
 */
import { crawlerFileResponse } from '@/seo/crawler-files';
import { sitemapIndexXml } from '@/seo/language-sitemap';
import { readSettings } from '@/settings/settings';

export const dynamic = 'force-dynamic';

export function GET(request: Request): Promise<Response> {
  const { siteUrl } = readSettings();
  // SEO-07, ANA-15: never cached, its reads told to PostHog.
  return crawlerFileResponse(
    request,
    'sitemap',
    sitemapIndexXml(siteUrl),
    'application/xml; charset=utf-8',
  );
}
