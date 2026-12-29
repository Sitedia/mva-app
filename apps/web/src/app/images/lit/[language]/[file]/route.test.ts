/** DEC-434: the drawing of a bed under its version, which a cache may keep, and under another one, which it may not. */
import type { StandardLayout } from '@mva/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { carDrawingPath } from '@/articles/bed-layouts';
import { getArticle } from '@/backend/articles';
import { messages } from '@/messages/fr';
import { GET } from './route';

vi.mock('@/backend/articles', () => ({ getArticle: vi.fn() }));
vi.mock('@/backend/translations', () => ({ getTranslation: vi.fn() }));

const bed = (layout: StandardLayout['layout']): StandardLayout => ({
  layout,
  variant: null,
  kit: null,
  budget: null,
  lesson: null,
  mattresses: [],
  status: 'possible',
  gear: [],
  checks: [],
});
const TWO = bed('deux-places-arriere');
const ONE = bed('une-place-arriere');
const KEPT = 'public, max-age=86400';

const publish = (layouts: StandardLayout[]) => {
  const vehicleSizes = { configurations: [], common: null, layouts };
  vi.mocked(getArticle).mockResolvedValue({ vehicleSizes } as never);
};

const read = async (path: string) => {
  const url = new URL(path, 'https://example.fr');
  const [language = '', file = ''] = url.pathname.split('/', 5).slice(3);
  const answer = await GET(new Request(url), { params: Promise.resolve({ language, file }) });
  return { status: answer.status, cache: answer.headers.get('Cache-Control') };
};

const addressOfTwo = (view: 'top' | 'side') =>
  carDrawingPath(
    { language: 'fr', code: 'peugeot-206', messages },
    { layout: TWO, index: 0, view },
  );

describe('the drawing of a bed', () => {
  beforeEach(() => {
    publish([TWO, ONE]);
  });

  it('is kept a day under the address that the page gives', async () => {
    expect(await read(addressOfTwo('top'))).toEqual({ status: 200, cache: KEPT });
    expect(await read(addressOfTwo('side'))).toEqual({ status: 200, cache: KEPT });
  });

  it('is never kept when another bed took its rank', async () => {
    const former = addressOfTwo('top');
    publish([ONE, TWO]);
    expect(await read(former)).toEqual({ status: 200, cache: 'no-store' });
  });

  it('answers without a version, and for the drawing in volume', async () => {
    expect(await read('/images/lit/fr/peugeot-206-1.svg')).toEqual({ status: 200, cache: KEPT });
    const volume = await read('/images/lit/fr/dessin-une-place-arriere.svg');
    expect(volume).toEqual({ status: 200, cache: KEPT });
  });

  it('answers 404 for a bed, a sheet or a language that is not', async () => {
    for (const path of ['fr/peugeot-206-3.svg', 'fr/hamac.svg', 'xx/peugeot-206-1.svg']) {
      const { status } = await read(`/images/lit/${path}`);
      expect(status).toBe(404);
    }
  });
});
