/**
 * PHOTO-05: the images of an article in the sitemap: the photo of its header or its illustration, then its carousel,
 * never a photo that isn't published or not to reproduce.
 */
import { describe, expect, it } from 'vitest';
import type { PhotoItem } from '@mva/shared';
import { articleImages } from './sitemap-images';

const SITE = 'https://ma-voiture-amenagee.fr';

function photo(name: string): PhotoItem {
  return {
    name,
    path: `photos/roadtrip-9-lac-de-bethmale/${name}.webp`,
    width: 2048,
    height: 1152,
    alt: 'Le Duster au bord du lac',
    caption: null,
    period: 'mars 2026',
    roadtrip: 'roadtrip-9-lac-de-bethmale',
    zones: ['pyrenees'],
    categories: ['bivouac'],
    articles: [],
    caution: null,
    story: null,
    place: null,
    vehicle: null,
    month: null,
    keywords: [],
  };
}

// list-photos never holds a photo not to reproduce: only `lac` and `neige` are published here.
const PUBLISHED = new Map([photo('lac'), photo('neige')].map(item => [item.name, item]));
const IMAGE = { name: 'bivouac', digest: 'a'.repeat(64), alt: 'Une voiture au bivouac' };

describe('articleImages (PHOTO-05)', () => {
  it('lists the photo of the header, then the carousel, without a repeat', () => {
    const images = articleImages(
      { image: IMAGE, photo: 'lac', photos: ['lac', 'neige'] },
      PUBLISHED,
      SITE,
    );
    expect(images).toEqual([
      `${SITE}/images/photos/roadtrip-9-lac-de-bethmale/lac.webp`,
      `${SITE}/images/photos/roadtrip-9-lac-de-bethmale/neige.webp`,
    ]);
  });

  it('lists the illustration without a photo of the header, and leaves out a photo not published', () => {
    const images = articleImages(
      {
        image: IMAGE,
        photo: 'rechaud-dans-la-voiture',
        photos: ['rechaud-dans-la-voiture', 'neige'],
      },
      PUBLISHED,
      SITE,
    );
    expect(images).toEqual([
      `${SITE}/images/bivouac.webp?v=aaaaaaaaaaaa`,
      `${SITE}/images/photos/roadtrip-9-lac-de-bethmale/neige.webp`,
    ]);
  });
});
