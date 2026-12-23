/**
 * The images of an article in `/sitemap.xml` (PHOTO-05): the image of its header, its photo or else its illustration,
 * then the photos of its carousel or of its gallery. A name finds its photo among the published photos of `list-photos`,
 * which never holds a photo not to reproduce (TRAV-09): such a photo never reaches the sitemap.
 */
import type { ArticleItem, PhotoItem } from '@mva/shared';
import { imagePath, photoPath } from '@/navigation/paths';

export function articleImages(
  article: Pick<ArticleItem, 'image' | 'photo' | 'photos'>,
  photos: Map<string, PhotoItem>,
  siteUrl: string,
): string[] {
  const images: string[] = [];
  const header = article.photo ? photos.get(article.photo) : undefined;
  if (header) images.push(photoPath(header.path));
  else if (article.image) images.push(imagePath(article.image));
  for (const name of article.photos) {
    const photo = photos.get(name);
    if (photo && photo !== header) images.push(photoPath(photo.path));
  }
  return images.map(path => `${siteUrl}${path}`);
}
