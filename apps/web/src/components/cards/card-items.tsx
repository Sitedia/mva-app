/**
 * Each thing of the site as a card (`CardItem`): a guide, a road trip, a showroom. DEC-242: the site has no product
 * sheet, news article, gallery, or sheet of testimonies any more.
 */
import type {
  ArticleItem,
  ContentLanguage,
  PhotoItem,
  RoadtripItem,
  SelectionItem,
  SheetLesson,
  ShowroomItem,
} from '@mva/shared';
import fallback from '../../../brand/fallback.webp';
import { numberedTitle } from '@/articles/sheets';
import { videoThumbnailPath } from '@/components/articles/video-object';
import { roadtripFactList } from '@/components/travels/roadtrip-facts';
import {
  articlePath,
  documentPath,
  imagePath,
  photoPath,
  roadtripPath,
  showroomPath,
} from '@/navigation/paths';
import type { CardImage, CardItem } from './content-card';

const FALLBACK_ALT = 'Ma Voiture Aménagée';

/** IMG-02: the image of an article, or the fallback image of the site. */
export function articleImage(article: Pick<ArticleItem, 'image'> & { title?: string }): CardImage {
  return article.image
    ? { src: imagePath(article.image), alt: article.image.alt, width: 1280, height: 720 }
    : { src: fallback, alt: article.title ?? FALLBACK_ALT };
}

/**
 * DEC-249: the image of the card of a kit: the photo of the author that illustrates the list, else the illustration of
 * the guide of the kit (SEL-07), else the fallback image of the site; never the image of a product.
 */
export function kitImage(kit: Pick<SelectionItem, 'photo' | 'image'>): CardImage {
  return kit.photo
    ? { src: photoPath(kit.photo.path), alt: kit.photo.alt, width: 1280, height: 720 }
    : articleImage(kit);
}

export function photoImage(
  photo: PhotoItem | null | undefined,
  fallbackAlt: string = FALLBACK_ALT,
): CardImage {
  return photo
    ? { src: photoPath(photo.path), alt: photo.alt, width: photo.width, height: photo.height }
    : { src: fallback, alt: fallbackAlt };
}

/** DEC-245: the photo of the author that opens an article, found by its name, or undefined. */
export function photoOf(
  article: Pick<ArticleItem, 'photo'>,
  photos: Map<string, PhotoItem> | undefined,
): PhotoItem | undefined {
  return article.photo ? photos?.get(article.photo) : undefined;
}

/**
 * DEC-377: a sheet of the path shows its number and its short subject (« 24. Choisir sa station électrique »): the
 * reader already knows that the site is about cars, and the whole title stays on its page and for Google; DEC-283: the
 * sheet of a model of car shows its name alone (« Dacia Duster 3 »). Without a short subject, the title.
 */
export function cardTitle({
  contentType,
  label,
  title,
  order,
}: Pick<ArticleItem, 'contentType' | 'label' | 'title' | 'order'>): string {
  return contentType === 'vehicle' && label ? label : numberedTitle(label ?? title, order);
}

/**
 * A guide: its title, its description under it. `href`: DEC-303: the address of its
 * translation on the page of a language.
 */
export function articleCard(
  article: ArticleItem,
  { photo, href }: { photo?: PhotoItem | undefined; href?: string } = {},
): CardItem {
  return {
    key: article.code,
    href: href ?? articlePath(article.code),
    title: cardTitle(article),
    // DEC-245: the photo of the author that opens the sheet, else its illustration.
    image: photo ? photoImage(photo) : articleImage(article),
    description: article.description,
  };
}

/**
 * DOC-19, DEC-358: a lesson of « Continuer la lecture »: its title, its description, and the photo of the product that it
 * shows, else the photo at the head of its page, found by its name, else the image of the site.
 */
export function lessonCard(
  lesson: SheetLesson,
  language: ContentLanguage,
  photos: Map<string, PhotoItem>,
): CardItem {
  // STUDY-03: a case study shows the thumbnail of its video.
  const thumbnail: CardImage | null = lesson.videoId
    ? { src: videoThumbnailPath(lesson.videoId), alt: lesson.name, width: 1280, height: 720 }
    : null;
  const pagePhoto = lesson.pagePhoto ? photos.get(lesson.pagePhoto) : undefined;
  return {
    key: lesson.code,
    href: documentPath(lesson.code, language),
    title: lesson.name,
    image:
      thumbnail ??
      (lesson.photo
        ? { src: photoPath(lesson.photo.path), alt: lesson.photo.alt, width: 1280, height: 720 }
        : photoImage(pagePhoto, lesson.name)),
    description: lesson.description,
  };
}

/** SHOW-05, DEC-242: a showroom of « Showrooms », on the page `/tests-materiel`. */
export function showroomCard(showroom: ShowroomItem, language: ContentLanguage = 'fr'): CardItem {
  return {
    key: showroom.code,
    href: showroomPath(showroom.code, language),
    title: showroom.name,
    image: articleImage(showroom),
    description: showroom.description,
  };
}

/** RTRIP-01: a road trip: its cover, its period and its nights (DEC-264: without its vehicle), its title. */
export function roadtripCard(roadtrip: RoadtripItem, language: ContentLanguage = 'fr'): CardItem {
  return {
    key: roadtrip.code,
    href: roadtripPath(roadtrip.code, language),
    title: roadtrip.title,
    image: photoImage(roadtrip.cover),
    facts: roadtripFactList(roadtrip, language),
  };
}
