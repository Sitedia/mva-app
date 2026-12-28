/** DEC-374, DEC-413: where the former addresses of `/savoir` lead, in the language of the page. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const backend = vi.hoisted(() => ({
  listAllArticles: vi.fn(),
  listProductPages: vi.fn(),
  readSheetSlugs: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('./articles', () => ({ listAllArticles: backend.listAllArticles }));
vi.mock('./showrooms', () => ({ listProductPages: backend.listProductPages }));
vi.mock('./translations', () => ({ readSheetSlugs: backend.readSheetSlugs }));

import { readPageOfFormerNotion } from './former-lessons';

describe('the address of a former notion without a lesson (DEC-413)', () => {
  beforeEach(() => {
    backend.listAllArticles.mockResolvedValue([{ code: 'peugeot-5008-2', formerCodes: [] }]);
    backend.listProductPages.mockResolvedValue([{ product: { code: 'bouilloire-vegena-500ml' } }]);
    backend.readSheetSlugs.mockResolvedValue(
      new Map([['peugeot-5008-2', 'sleeping-in-a-peugeot-5008-2']]),
    );
  });

  it('leads to the sheet of the car, in the language of the page', async () => {
    expect(await readPageOfFormerNotion('peugeot-5008-2', 'fr')).toBe(
      '/guides-pratiques/peugeot-5008-2',
    );
    expect(await readPageOfFormerNotion('peugeot-5008-2', 'en')).toBe(
      '/en/sleeping-in-a-peugeot-5008-2',
    );
  });

  it('leads to the page of the product, in the language of the page', async () => {
    expect(await readPageOfFormerNotion('bouilloire-vegena-500ml', 'fr')).toBe(
      '/tests-materiel/bouilloire-vegena-500ml',
    );
    expect(await readPageOfFormerNotion('bouilloire-vegena-500ml', 'en')).toBe(
      '/en/gear/bouilloire-vegena-500ml',
    );
    expect(backend.listProductPages).toHaveBeenLastCalledWith('en');
  });

  it('leads nowhere for a code that no page carries', async () => {
    expect(await readPageOfFormerNotion('puycelsi', 'fr')).toBeNull();
  });
});
