/** DEC-374, DEC-413: where the former addresses of `/savoir` lead, in the language of the page. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const backend = vi.hoisted(() => ({
  listAllArticles: vi.fn(),
  readSheetSlugs: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('./articles', () => ({ listAllArticles: backend.listAllArticles }));
vi.mock('./translations', () => ({ readSheetSlugs: backend.readSheetSlugs }));

import { readPageOfFormerNotion } from './former-lessons';

describe('the address of a former notion without a lesson (DEC-413)', () => {
  beforeEach(() => {
    backend.listAllArticles.mockResolvedValue([{ code: 'peugeot-5008-2', formerCodes: [] }]);
    backend.readSheetSlugs.mockResolvedValue(
      new Map([
        ['peugeot-5008-2', 'sleeping-in-a-peugeot-5008-2'],
        ['bouilloire-electrique-portable', 'travel-kettle'],
      ]),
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

  it('leads a product to the sheet of its need, in the language of the page', async () => {
    expect(await readPageOfFormerNotion('bouilloire-vegena-500ml', 'fr')).toBe(
      '/guides-pratiques/bouilloire-electrique-portable',
    );
    expect(await readPageOfFormerNotion('bouilloire-vegena-500ml', 'en')).toBe('/en/travel-kettle');
  });

  it('leads nowhere for a code that no page carries', async () => {
    expect(await readPageOfFormerNotion('puycelsi', 'fr')).toBeNull();
  });
});
