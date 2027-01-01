/** SHOW-12, DEC-449: the page of the test of a product. */
import { describe, expect, it, vi } from 'vitest';

import type { ProductPage } from '@/backend/showrooms';

import { productPageMetadata, productRouteMetadata, productStructuredData } from './product-page';

vi.mock('server-only', () => ({}));
vi.mock('@/backend/showrooms', () => ({ productPageOf: () => Promise.resolve(null) }));
vi.mock('@/settings/settings', () => ({
  readSettings: () => ({ siteUrl: 'https://ma-voiture-amenagee.fr' }),
}));

const page = {
  product: {
    code: 'oreiller',
    name: 'Quechua Oreiller de camping',
    label: 'Oreiller',
    title: 'Oreiller de camping Quechua pour dormir en voiture',
    description: 'Un oreiller en mousse.',
    presentation: 'Une présentation.',
    photo: { path: 'photos/produits/oreiller.webp' },
    tests: [{ code: 'temoignage-auteur-oreiller', content: "J'ai bien dormi." }],
    reads: [],
  },
  languages: ['fr', 'en'],
  previous: null,
  next: null,
} as unknown as ProductPage;

describe('productStructuredData (SHOW-12, DEC-218, DEC-342)', () => {
  it('is a WebPage with its breadcrumb, never a Product, even with a test', () => {
    const data = productStructuredData(page, 'fr') as { '@graph': Record<string, unknown>[] };
    expect(data['@graph'].map(item => item['@type'])).toEqual(['WebPage', 'BreadcrumbList']);
    expect(data['@graph'][0]).toMatchObject({
      name: 'Oreiller de camping Quechua pour dormir en voiture',
      description: 'Un oreiller en mousse.',
      inLanguage: 'fr',
    });
    expect(JSON.stringify(data)).not.toMatch(/"(Product|Review)"/);
  });
});

describe('productPageMetadata (SHOW-12, DEC-449)', () => {
  it('says the test, with the languages of the list', () => {
    const metadata = productPageMetadata(page, 'en');
    expect(JSON.stringify(metadata.title)).toContain('the test');
    expect(metadata.robots).toBeUndefined();
    expect(metadata.alternates?.canonical).toBe('/en/gear/oreiller');
    expect(Object.keys(metadata.alternates?.languages ?? {})).toEqual(
      expect.arrayContaining(['fr', 'en']),
    );
    expect(metadata.alternates?.languages).not.toHaveProperty('de');
  });

  it('keeps a page without its test out of the index', async () => {
    const untested = { ...page, product: { ...page.product, tests: [], description: null } };
    const metadata = productPageMetadata(untested, 'fr');
    expect(metadata.robots).toEqual({ index: false });
    expect(metadata.description).toContain('Oreiller');
    expect(await productRouteMetadata('inconnu', 'fr')).toEqual({ robots: { index: false } });
  });
});
