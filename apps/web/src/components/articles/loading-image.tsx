'use client';
/**
 * An image of the site (IMG-02) with a still color in its place while it loads (DEC-456), until the photo is drawn.
 * Next.js calls `onLoad` even when the image loaded before React hydrated the page. An image of the media bucket is
 * read in the variant of its width (IMG-08).
 */
import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { isMediaImage, variantLoader } from '@/images/variant-loader';

/**
 * IMG-05: the quality of a thumbnail (a card, a tile, a row) for the optimizer; an image of the full width keeps the
 * default, 60. The variants of the media bucket have their own quality (IMG-08).
 */
export const THUMBNAIL_QUALITY = 50;

export function LoadingImage({ className, onLoad, alt, ...properties }: ImageProps) {
  const [isLoaded, setLoaded] = useState(false);
  const classes = [className, isLoaded ? '' : 'image-loading'].filter(Boolean).join(' ');
  return (
    <Image
      {...properties}
      {...(isMediaImage(properties.src) ? { loader: variantLoader } : {})}
      alt={alt}
      className={classes || undefined}
      onLoad={event => {
        setLoaded(true);
        onLoad?.(event);
      }}
    />
  );
}
