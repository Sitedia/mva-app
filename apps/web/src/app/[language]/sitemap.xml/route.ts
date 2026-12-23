/**
 * `/<language>/sitemap.xml` (TRANS-10, DEC-299): the sitemap of the pages of a language; `/sitemap.xml`, their index,
 * lists it. DEC-303: a language where the whole site is translated lists all its pages, read in that language. DEC-304:
 * `/fr/sitemap.xml` is the French sitemap; the French pages stay at the root of the site.
 */
import { isForeignLanguage, isFullLanguage, type FullLanguage } from '@mva/shared';
import { listDocumentDates } from '@/backend/documents';
import { listProductPages, listShowrooms } from '@/backend/showrooms';
import { readAllTranslatedPages } from '@/backend/translated-pages';
import { listTranslations } from '@/backend/translations';
import { crawlerFileResponse } from '@/seo/crawler-files';
import { listPhotos, listRoadtrips } from '@/backend/travels';
import { frenchSitemapPages } from '@/seo/french-sitemap';
import { languageSitemap, sitemapXml, type LanguageContent } from '@/seo/language-sitemap';
import { readSettings } from '@/settings/settings';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ language: string }> };

async function contentOf(language: FullLanguage): Promise<LanguageContent> {
  const [documents, roadtrips, photos, showrooms, products, translated] = await Promise.all([
    listDocumentDates(language),
    listRoadtrips(language),
    listPhotos(true, language),
    listShowrooms(language),
    listProductPages(language),
    readAllTranslatedPages(),
  ]);
  return {
    language,
    documents,
    roadtrips: roadtrips.items,
    photos: photos.items,
    showrooms,
    products: products.map(page => ({ code: page.product.code, showroom: page.showroom.code })),
    translated,
  };
}

export async function GET(request: Request, { params }: Context): Promise<Response> {
  const { language } = await params;
  const { siteUrl } = readSettings();
  if (language === 'fr') {
    return xmlResponse(request, sitemapXml(siteUrl, await frenchSitemapPages(siteUrl)));
  }
  if (!isForeignLanguage(language)) return new Response('Not found', { status: 404 });
  const translations = await listTranslations();
  const content = isFullLanguage(language) ? await contentOf(language) : undefined;
  return xmlResponse(request, languageSitemap(siteUrl, language, translations, content));
}

/** SEO-07, ANA-15: never cached, its reads told to PostHog. */
function xmlResponse(request: Request, xml: string): Promise<Response> {
  return crawlerFileResponse(request, 'sitemap', xml, 'application/xml; charset=utf-8');
}
