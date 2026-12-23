/**
 * The image at the head of a page of a detail (IMG-02, PHOTO-03): an illustration, a photo of the author, or the
 * fallback image of the site, loaded first. A photo not to reproduce shows whole, so that its band stays in view
 * (TRAV-09).
 */
import type { CardImage } from '@/components/cards/content-card';
import { LoadingImage } from './loading-image';

export function HeaderImage({ image, whole = false }: { image: CardImage; whole?: boolean }) {
  return (
    <LoadingImage
      src={image.src}
      alt={image.alt}
      {...(image.width && image.height ? { width: image.width, height: image.height } : {})}
      sizes="(min-width: 660px) 620px, 100vw"
      priority
      {...(whole && { style: { aspectRatio: 'auto' } })}
    />
  );
}
