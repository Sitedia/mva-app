/**
 * The French sitemap, `/fr/sitemap.xml` (SEO-01, DEC-304): the home page, the list of the sheets, every category, the
 * pages of the sections, the showrooms, the road trips with their photos (GAL-03), the base documentaire with its pages
 * and its indexable documents (DOC-13), and every guide (the guides of the kits included, DEC-213) with the date of its
 * last change and its images: its header and its photos (PHOTO-05). DEC-242: the site publishes guides only; the
 * product sheets the backend may still hold are left out. TRANS-10, DEC-299: the home
 * page, the static pages, and the sheets that have translations carry their `hreflang` links; DEC-303: so do the pages
 * of the sections that the full languages translate (the vehicles, the base documentaire, the road trips, the photos,
 * the showrooms). The French pages stay at the root of the site: only their sitemap is under `/fr`.
 */
import { listAllArticles } from '@/backend/articles';
import { listDocumentDates } from '@/backend/documents';
import { listProductPages, listShowrooms } from '@/backend/showrooms';
import { readAllTranslatedPages } from '@/backend/translated-pages';
import { listTranslations } from '@/backend/translations';
import { listPhotos, listRoadtrips } from '@/backend/travels';
import { PATHS, articlePath, stagePath } from '@/navigation/paths';
import { AUTHOR_PAGES } from '@/languages/language-paths';
import { homePaths, sheetPaths, stagePaths, staticPaths } from './alternates';
import { documentPages } from './document-sitemap';
import { gearPages, vehiclesPage } from './gear-sitemap';
import { articleImages } from './sitemap-images';
import { latestDate, type SitemapPage } from './sitemap-page';
import { travelPages } from './travel-sitemap';

// DEC-292, DEC-299: the page of Léo, « Vérifier mon aménagement », « Qui suis-je ? », and the privacy notice, which have their translations.
const STATIC_SECTIONS = ['chat', 'layoutCheck', ...AUTHOR_PAGES, 'privacy'] as const;

export async function frenchSitemapPages(siteUrl: string): Promise<SitemapPage[]> {
  const [all, photos, roadtrips, showrooms, products, documents, translations, translated] =
    await Promise.all([
      listAllArticles(),
      listPhotos(true),
      listRoadtrips(),
      listShowrooms(),
      listProductPages(),
      listDocumentDates(),
      listTranslations(),
      readAllTranslatedPages(),
    ]);
  const items = all.filter(item => item.type === 'guide');
  const pillars = items.filter(item => item.contentType !== 'vehicle');
  const vehicles = items.filter(item => item.contentType === 'vehicle');
  // DEC-244, DEC-282: only stages that have non-vehicle pillar sheets.
  const stages = new Set(pillars.map(item => item.stage).filter(stage => stage !== null));
  // TRAV-09: a photo not to reproduce is an image of its own page only (PHOTO-05).
  const photosByName = new Map(
    photos.items.filter(photo => !photo.caution).map(photo => [photo.name, photo]),
  );
  const sheetsDate = latestDate(pillars);
  return [
    {
      path: PATHS.home,
      paths: homePaths(),
    },
    {
      path: PATHS.sheets,
      paths: staticPaths('sheets'),
      ...(sheetsDate && { lastModified: sheetsDate }),
    },
    vehiclesPage('fr', latestDate(vehicles)),
    // SHOW-10: the showrooms of « Showrooms »; SHOW-12: the pages of the tests of their products.
    ...gearPages(
      showrooms,
      'fr',
      translated,
      products.map(page => ({ code: page.product.code, showroom: page.showroom.code })),
    ),
    { path: PATHS.legal },
    ...STATIC_SECTIONS.map(page => ({ path: PATHS[page], paths: staticPaths(page) })),
    ...[...stages].map(code => {
      const stageDate = latestDate(pillars.filter(item => item.stage === code));
      return {
        path: stagePath(code),
        paths: stagePaths(code),
        ...(stageDate && { lastModified: stageDate }),
      };
    }),
    // RTRIP-01, GAL-03: the road trips, with their photos, and the terms of the photos (a legal page, in French).
    ...travelPages(siteUrl, roadtrips.items, photos.items, 'fr', translated),
    { path: PATHS.photoTerms },
    ...documentPages(documents),
    ...items.map(article => ({
      path: articlePath(article.code),
      lastModified: article.updatedOn,
      images: articleImages(article, photosByName, siteUrl),
      paths: sheetPaths(article.code, translations),
    })),
  ];
}
