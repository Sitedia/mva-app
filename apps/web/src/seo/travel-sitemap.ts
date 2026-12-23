/**
 * The travels in the sitemaps (SEO-01, GAL-03): `/road-trips`, each road trip with its photos as an image sitemap, the
 * page of each photo of a road trip with its photo (PHOTO-05, DEC-294), so that Google Images finds them. A photo not to
 * reproduce is only on its own page, never with its road trip. DEC-303: the same pages in a full language, each with its
 * `hreflang` links.
 */
import type { ContentLanguage, ListPhotosAnswer, RoadtripItem } from '@mva/shared';
import { photoPagePath, photoPath, roadtripPath, sectionPath } from '@/navigation/paths';
import type { TranslatedPagesByLanguage } from '@/backend/translated-pages';
import { contentPaths, translatedIn } from './alternates';
import type { SitemapPage } from './sitemap-page';

export function travelPages(
  siteUrl: string,
  roadtrips: RoadtripItem[],
  photos: ListPhotosAnswer['items'],
  language: ContentLanguage = 'fr',
  translated?: TranslatedPagesByLanguage,
): SitemapPage[] {
  const imageOf = (path: string) => `${siteUrl}${photoPath(path)}`;
  return [
    {
      path: sectionPath(language, 'roadtrips'),
      paths: contentPaths(other => sectionPath(other, 'roadtrips')),
    },
    ...roadtrips.map(roadtrip => ({
      path: roadtripPath(roadtrip.code, language),
      paths: contentPaths(
        other => roadtripPath(roadtrip.code, other),
        translatedIn(translated, 'roadtrips', roadtrip.code),
      ),
      images: photos
        .filter(photo => photo.roadtrip === roadtrip.code && !photo.caution)
        .map(photo => imageOf(photo.path)),
    })),
    ...photos
      .filter(photo => photo.roadtrip !== null)
      .map(photo => ({
        path: photoPagePath(photo.name, language),
        paths: contentPaths(
          other => photoPagePath(photo.name, other),
          translatedIn(translated, 'photos', photo.name),
        ),
        images: [imageOf(photo.path)],
      })),
  ];
}
