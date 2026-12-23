/**
 * PHOTO-03, DEC-250: the photo at the head of an article opens in large with its size and its caption (DEC-351: an
 * illustration never opens).
 */
import { describe, expect, it } from 'vitest';
import type { PhotoItem } from '@mva/shared';
import { photoSlide } from './slides';

describe('photoSlide (PHOTO-01, DEC-294)', () => {
  const photo: PhotoItem = {
    name: 'beille-pins-enneiges',
    path: 'photos/roadtrip-13-plateau-de-beille/beille-pins-enneiges.webp',
    width: 2048,
    height: 1536,
    alt: 'Des pins sous la neige',
    caption: null,
    period: 'novembre 2026',
    roadtrip: 'roadtrip-13-plateau-de-beille',
    zones: [],
    categories: [],
    articles: [],
    caution: null,
    story: null,
    place: null,
    vehicle: null,
    month: null,
    keywords: [],
  };

  it('links a photo of a road trip to its page', () => {
    expect(photoSlide(photo).page).toBe('/photos/beille-pins-enneiges');
  });

  it('gives no page to a photo out of a road trip', () => {
    expect(photoSlide({ ...photo, roadtrip: null }).page).toBeNull();
  });
});
