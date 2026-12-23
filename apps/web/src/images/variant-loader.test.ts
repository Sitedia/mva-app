/** IMG-08: the variants of the images of the media bucket, chosen by the width that next/image asks for. */
import { describe, expect, it } from 'vitest';
import { isMediaImage, variantPath } from './variant-loader';

describe('the loader of the variants', () => {
  it('IMG-08: asks for the variant of an illustration, with its version', () => {
    expect(variantPath('/images/buee-voiture.webp?v=0123456789ab', 828)).toBe(
      '/images/buee-voiture.w828.webp?v=0123456789ab',
    );
  });

  it('IMG-08: asks for the variant of a photo, and the smallest width that covers the request', () => {
    expect(variantPath('/images/photos/roadtrip-1-arbon/arbon.webp', 300)).toBe(
      '/images/photos/roadtrip-1-arbon/arbon.w384.webp',
    );
    expect(variantPath('/images/photos/roadtrip-1-arbon/arbon.webp', 3840)).toBe(
      '/images/photos/roadtrip-1-arbon/arbon.w1920.webp',
    );
  });

  it('IMG-08: leaves the static images to the optimizer', () => {
    expect(isMediaImage('/images/buee-voiture.webp?v=0123456789ab')).toBe(true);
    expect(isMediaImage('/_next/static/media/logo.svg')).toBe(false);
    expect(isMediaImage({ src: '/_next/static/media/fallback.webp' })).toBe(false);
  });
});
