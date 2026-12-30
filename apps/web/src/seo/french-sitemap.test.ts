import { describe, expect, it, vi } from 'vitest';
import { listAllArticles } from '@/backend/articles';
import { listPhotos } from '@/backend/travels';
import { frenchSitemapPages } from './french-sitemap';

vi.mock('server-only', () => ({}));
vi.mock('@/backend/articles', () => ({ listAllArticles: vi.fn() }));
vi.mock('@/backend/documents', () => ({ listDocumentDates: () => Promise.resolve([]) }));
vi.mock('@/backend/showrooms', () => ({
  listShowrooms: () => Promise.resolve([]),
  listProductPages: () => Promise.resolve([]),
}));
vi.mock('@/backend/translated-pages', () => ({
  readAllTranslatedPages: () => Promise.resolve({}),
}));
vi.mock('@/backend/translations', () => ({ listTranslations: () => Promise.resolve([]) }));
vi.mock('@/backend/travels', () => ({
  listPhotos: vi.fn(),
  listRoadtrips: () => Promise.resolve({ items: [] }),
}));

const article = (code: string, over: object = {}) => ({
  code,
  type: 'guide',
  contentType: 'guide',
  stage: 'dormir',
  updatedOn: '2026-12-29',
  image: null,
  photo: null,
  photos: [],
  ...over,
});

describe('frenchSitemapPages (SEO-01, DEC-436)', () => {
  it('lists the page of the sheets, with the date of the last one changed', async () => {
    vi.mocked(listPhotos).mockResolvedValue({ items: [] } as never);
    vi.mocked(listAllArticles).mockResolvedValue([
      article('choisir-matelas'),
      article('zone-grise', { updatedOn: '2026-12-30', stage: 'amenager' }),
      article('dacia-duster-3', { contentType: 'vehicle', updatedOn: '2026-12-31', stage: null }),
      article('ancienne-fiche', { type: 'product' }),
    ] as never);
    const pages = await frenchSitemapPages('https://site.test');
    const page = (path: string) => pages.find(item => item.path === path);
    expect(page('/fiches-pratiques')?.lastModified).toBe('2026-12-30');
    expect(page('/guides-pratiques/dacia-duster-3')?.lastModified).toBe('2026-12-31');
    expect(page('/guides-pratiques/ancienne-fiche')).toBeUndefined();
    expect(page('/')).toBeDefined();
  });

  it('lists the page of the sheets without a date while none is published', async () => {
    vi.mocked(listPhotos).mockResolvedValue({ items: [] } as never);
    vi.mocked(listAllArticles).mockResolvedValue([]);
    const pages = await frenchSitemapPages('https://site.test');
    expect(pages.find(item => item.path === '/fiches-pratiques')).not.toHaveProperty(
      'lastModified',
    );
  });
});
