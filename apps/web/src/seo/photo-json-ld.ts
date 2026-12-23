/**
 * The `ImageObject` of a photo of the author (GAL-03), for Google Images: its creator, its credit, its copyright, and
 * the page of its terms of use as its licence.
 */
import type { ContentLanguage, PhotoItem } from '@mva/shared';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { travelMessagesOf } from '@/messages/travels';
import { PATHS, photoPath } from '@/navigation/paths';

/** DEC-303: in the language of the page; the terms of the photos, a legal page, stay French. */
export function photoObject(
  photo: PhotoItem,
  siteUrl: string,
  language: ContentLanguage = 'fr',
): object {
  const { site } = messagesOf(language);
  const author = site.author;
  const terms = `${siteUrl}${PATHS.photoTerms}`;
  return {
    '@type': 'ImageObject',
    contentUrl: `${siteUrl}${photoPath(photo.path)}`,
    width: photo.width,
    height: photo.height,
    name: photo.alt,
    ...(photo.caption && { caption: photo.caption }),
    creator: {
      '@type': 'Person',
      name: author,
      url: `${siteUrl}${staticPathOf(language, 'about')}`,
    },
    creditText: `${author}, ${site.name}`,
    copyrightNotice: travelMessagesOf(language).photos.copyright(author),
    license: terms,
    acquireLicensePage: terms,
  };
}
