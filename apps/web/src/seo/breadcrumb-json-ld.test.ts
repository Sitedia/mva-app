/**
 * SEO-06, DEC-282: schema.org BreadcrumbList builder for detail and hub pages.
 */
import { describe, expect, it } from 'vitest';
import { breadcrumbList } from './breadcrumb-json-ld';

describe('breadcrumbList (SEO-06, DEC-282)', () => {
  it('builds 1-indexed ListItem entries with absolute URLs and a trailing slash on the home page', () => {
    expect(
      breadcrumbList(
        [
          { name: 'Ma Voiture Aménagée', path: '/' },
          { name: 'Voitures aménageables', path: '/vehicules' },
          { name: 'Dacia Jogger', path: '/guides-pratiques/dacia-jogger' },
        ],
        'https://ma-voiture-amenagee.fr',
      ),
    ).toEqual({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Ma Voiture Aménagée',
          item: 'https://ma-voiture-amenagee.fr/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Voitures aménageables',
          item: 'https://ma-voiture-amenagee.fr/vehicules',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Dacia Jogger',
          item: 'https://ma-voiture-amenagee.fr/guides-pratiques/dacia-jogger',
        },
      ],
    });
  });
});
