/**
 * GAL-03: a photo of the author is an `ImageObject` with its creator, its credit, its copyright, and its licence.
 */
import { describe, expect, it } from 'vitest';
import { illustrationObject, photoObject } from './photo-json-ld';

describe('photoObject (GAL-03)', () => {
  it('names the author, the copyright, and the page of the terms', () => {
    const photo = photoObject(
      {
        name: 'bethmale-duster-neige',
        path: 'photos/roadtrip-9-lac-de-bethmale/bethmale-duster-neige.webp',
        width: 2048,
        height: 1152,
        alt: 'Le Duster sous la neige au lac de Bethmale',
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
      },
      'https://ma-voiture-amenagee.fr',
    );
    expect(photo).toMatchObject({
      '@type': 'ImageObject',
      contentUrl:
        'https://ma-voiture-amenagee.fr/images/photos/roadtrip-9-lac-de-bethmale/bethmale-duster-neige.webp',
      creator: { '@type': 'Person', name: 'Cédric' },
      creditText: 'Cédric, Ma Voiture Aménagée',
      license: 'https://ma-voiture-amenagee.fr/conditions-photos',
      acquireLicensePage: 'https://ma-voiture-amenagee.fr/conditions-photos',
    });
    expect(photo).not.toHaveProperty('caption');
  });
});

describe('illustrationObject (GAL-03, DEC-405)', () => {
  it('names the site, never the author, and says that an AI made the image', () => {
    const illustration = illustrationObject(
      {
        url: '/images/illustrations/couchage/matelas.webp',
        width: 1280,
        height: 720,
        alt: 'Un matelas',
      },
      'https://ma-voiture-amenagee.fr',
      'Ma Voiture Aménagée',
    );
    expect(illustration).toMatchObject({
      creator: { '@type': 'Organization', name: 'Ma Voiture Aménagée' },
      copyrightNotice: 'Ma Voiture Aménagée',
      license: 'https://ma-voiture-amenagee.fr/conditions-photos',
      acquireLicensePage: 'https://ma-voiture-amenagee.fr/conditions-photos',
    });
    expect(JSON.stringify(illustration)).toContain('TrainedAlgorithmicMedia');
  });
});
