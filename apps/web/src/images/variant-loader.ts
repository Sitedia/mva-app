/**
 * IMG-08: the loader of next/image for the images of the media bucket: the variant of the width that next/image chose,
 * resized once by the corpus, instead of the optimizer of Next.js, which encoded each image on the server at its first
 * request. Any other image (the logo, the fallback, the photo of the author) keeps the optimizer.
 */
import type { ImageLoaderProps } from 'next/image';
import { MEDIA_WIDTHS } from '@mva/shared';

/**
 * `/images/<path>.webp[?v=…]` → `/images/<path>.w<width>.webp[?v=…]`, with the smallest width of the set that covers
 * the request.
 */
export function variantPath(source: string, width: number): string {
  const covering = MEDIA_WIDTHS.find(candidate => candidate >= width) ?? MEDIA_WIDTHS.at(-1);
  const [path = source, query] = source.split('?', 2);
  const variant = `${path.slice(0, -'.webp'.length)}.w${covering}.webp`;
  return query === undefined ? variant : `${variant}?${query}`;
}

/** An image served by the route /images/ of the site (IMG-01, IMG-06). */
export function isMediaImage(source: unknown): source is string {
  return (
    typeof source === 'string' && source.startsWith('/images/') && /\.webp(?:\?|$)/.test(source)
  );
}

export function variantLoader({ src: source, width }: ImageLoaderProps): string {
  return variantPath(source, width);
}
