/** SECT-02, SHOW-12: the gear in the sitemaps. */
import { describe, expect, it } from 'vitest';
import type { ProductPage } from '@/backend/showrooms';
import { gearPages } from './gear-sitemap';

const page = (code: string, tests: object[]) =>
  ({ product: { code, tests }, languages: ['fr', 'en'] }) as unknown as ProductPage;

describe('gear sitemap (DEC-449)', () => {
  it('lists the list, then the products that have their test, in the language', () => {
    const pages = [page('matelas', [{}]), page('organisateur', [])];
    expect(gearPages(pages, 'fr').map(item => item.path)).toEqual([
      '/tests-materiel',
      '/tests-materiel/matelas',
    ]);
    const english = gearPages(pages, 'en');
    expect(english[1]?.path).toBe('/en/gear/matelas');
    expect(english[1]?.paths).toMatchObject({ fr: '/tests-materiel/matelas' });
    expect(english[1]?.paths).not.toHaveProperty('de');
  });
});
