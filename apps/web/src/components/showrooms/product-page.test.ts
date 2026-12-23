import { describe, expect, it, vi } from 'vitest';

import type { ProductPage } from '@/backend/showrooms';

import { productStructuredData } from './product-page';

vi.mock('server-only', () => ({}));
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
  showroom: { code: 'decathlon', name: 'Mon matériel Decathlon' },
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
