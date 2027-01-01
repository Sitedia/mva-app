/** DEC-448: the read of « Mon matériel »; NAV-06: a failing backend never breaks the bar of a page. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const readArticles = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('./call-site', () => ({
  readArticles,
  inLanguage: (language: string) => (language === 'fr' ? {} : { language }),
}));

const { readGear } = await import('./showrooms');
const { readNavigation } = await import('./navigation');

beforeEach(() => {
  readArticles.mockReset();
});

describe('readGear (DEC-448)', () => {
  it('reads the first showroom, in the language of the page', async () => {
    const gear = { code: 'materiel' };
    readArticles.mockResolvedValueOnce({ items: [gear, { code: 'amazon' }] });
    readArticles.mockResolvedValueOnce(gear);
    expect(await readGear('en')).toBe(gear);
    expect(readArticles).toHaveBeenLastCalledWith(
      '/queries/get-showroom',
      { code: 'materiel', language: 'en' },
      expect.anything(),
    );
  });

  it('is null before the publication of the gear in the language', async () => {
    readArticles.mockResolvedValueOnce({ items: [] });
    expect(await readGear('fr')).toBeNull();
    expect(readArticles).toHaveBeenCalledTimes(1);
  });
});

describe('readNavigation (DEC-237)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('gives the size of the knowledge, or null before its first publication', async () => {
    const knowledge = { concepts: 1, testimonies: 2, relations: 3 };
    readArticles.mockResolvedValueOnce({ knowledge });
    expect(await readNavigation()).toEqual({ knowledge });
    readArticles.mockResolvedValueOnce(null);
    expect(await readNavigation()).toEqual({ knowledge: null });
  });

  it('leaves the page standing when the backend fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    readArticles.mockRejectedValueOnce(new Error('503'));
    expect(await readNavigation()).toEqual({ knowledge: null });
    expect(error).toHaveBeenCalled();
  });
});
