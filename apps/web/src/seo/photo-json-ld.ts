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

/**
 * DEC-400: the `ImageObject` of an illustration, which says that an AI made it, never the credit of a photo. DEC-405: its
 * creator is the site, never the author, and its terms are on the same page as those of the photos.
 */
export function illustrationObject(
  image: { url: string; width: number; height: number; alt: string },
  siteUrl: string,
  siteName: string,
): object {
  const terms = `${siteUrl}${PATHS.photoTerms}`;
  return {
    '@type': 'ImageObject',
    contentUrl: `${siteUrl}${image.url}`,
    width: image.width,
    height: image.height,
    name: image.alt,
    creator: { '@type': 'Organization', name: siteName, url: siteUrl },
    creditText: siteName,
    copyrightNotice: siteName,
    license: terms,
    acquireLicensePage: terms,
    digitalSourceType: 'https://schema.org/TrainedAlgorithmicMediaDigitalSource',
  };
}
