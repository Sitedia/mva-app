/**
 * The photos of a slideshow (GAL-05), apart from it so that a page rendered on the server can build them: a photo of
 * the author (DEC-351: an illustration, made by an AI, never opens in it).
 */
import type { ContentLanguage, PhotoItem } from '@mva/shared';
import { photoPagePath, photoPath } from '@/navigation/paths';

export type Slide = {
  name: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string | null;
  /** PHOTO-01: the page of a photo of a road trip, linked under it; none for an illustration. */
  page: string | null;
};

/** The photos that the backend answers in a language all have their page in it (TRANS-16). */
export function photoSlide(photo: PhotoItem, language: ContentLanguage = 'fr'): Slide {
  const { name, alt, width, height } = photo;
  return {
    name,
    src: photoPath(photo.path),
    alt,
    width,
    height,
    caption: photo.caption,
    page: photo.roadtrip ? photoPagePath(name, language) : null,
  };
}
