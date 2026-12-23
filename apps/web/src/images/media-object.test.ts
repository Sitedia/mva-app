/**
 * IMG-01, IMG-03, IMG-04, IMG-06: the proxy of the images and of the photos reads the media bucket at the path of the
 * request only, and answers `404` for any other path without calling the bucket.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as getImage } from '@/app/images/[file]/route';
import { GET as getPhoto } from '@/app/images/photos/[folder]/[file]/route';

vi.mock('server-only', () => ({}));
vi.mock('google-auth-library', () => ({
  GoogleAuth: class {
    getAccessToken = async () => 'token';
  },
}));

const fetchMock = vi.fn(async () => new Response('webp', { status: 200 }));

function photo(folder: string, file: string) {
  return getPhoto(new Request('http://localhost'), { params: Promise.resolve({ folder, file }) });
}

describe('the proxy of the media bucket', () => {
  beforeEach(() => {
    vi.stubEnv('SITE_URL', 'https://ma-voiture-amenagee.fr');
    vi.stubEnv('SITE_FUNCTION_URL', 'http://127.0.0.1:5001/site');
    vi.stubEnv('MEDIA_BUCKET', 'media');
    vi.stubEnv('ADMINISTRATOR_EMAILS', 'administrateur@ma-voiture-amenagee.fr');
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockClear();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('IMG-04, IMG-06: serves a photo from photos/<folder>/<name>.webp, cached a day', async () => {
    const response = await photo('roadtrip-9-lac-de-bethmale', 'bethmale-duster-neige.webp');
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=86400');
    expect(response.headers.get('Content-Type')).toBe('image/webp');
    expect(fetchMock.mock.calls[0]?.at(0)).toBe(
      'https://storage.googleapis.com/media/photos/roadtrip-9-lac-de-bethmale/bethmale-duster-neige.webp',
    );
  });

  it('IMG-03, IMG-06: answers 404 out of kebab case, without calling the bucket', async () => {
    for (const [folder, file] of [
      ['..', 'secret.webp'],
      ['Roadtrip', 'photo.webp'],
      ['roadtrip-9', 'photo.jpg'],
      ['roadtrip-9', '%2e%2e.webp'],
    ] as const) {
      const response = await photo(folder, file);
      expect(response.status).toBe(404);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('IMG-01, IMG-04: serves an illustration from <name>.webp, immutable for a year under its digest', async () => {
    const response = await getImage(new Request('http://localhost/images/x.webp?v=0123456789ab'), {
      params: Promise.resolve({ file: 'dangers-rechaud-gaz.webp' }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(fetchMock.mock.calls[0]?.at(0)).toBe(
      'https://storage.googleapis.com/media/dangers-rechaud-gaz.webp',
    );
  });

  it('IMG-04: keeps an illustration a day when its address has no digest', async () => {
    const response = await getImage(new Request('http://localhost/images/x.webp'), {
      params: Promise.resolve({ file: 'dangers-rechaud-gaz.webp' }),
    });
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=86400');
  });

  it('IMG-08: serves the variant of a width, under the cache of its original', async () => {
    const response = await getImage(
      new Request('http://localhost/images/x.w828.webp?v=0123456789ab'),
      {
        params: Promise.resolve({ file: 'dangers-rechaud-gaz.w828.webp' }),
      },
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(fetchMock.mock.calls[0]?.at(0)).toBe(
      'https://storage.googleapis.com/media/dangers-rechaud-gaz.w828.webp',
    );
    const photoVariant = await photo('roadtrip-1-arbon', 'arbon-duster.w384.webp');
    expect(photoVariant.status).toBe(200);
    expect(fetchMock.mock.calls[1]?.at(0)).toBe(
      'https://storage.googleapis.com/media/photos/roadtrip-1-arbon/arbon-duster.w384.webp',
    );
  });

  it('IMG-08: serves the original, an hour, while the variant is missing', async () => {
    fetchMock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
    const response = await getImage(
      new Request('http://localhost/images/x.w384.webp?v=0123456789ab'),
      {
        params: Promise.resolve({ file: 'dangers-rechaud-gaz.w384.webp' }),
      },
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600');
    expect(fetchMock.mock.calls[1]?.at(0)).toBe(
      'https://storage.googleapis.com/media/dangers-rechaud-gaz.webp',
    );
  });

  it('IMG-08: answers 404 for a width out of the set, without calling the bucket', async () => {
    const response = await getImage(new Request('http://localhost/images/x.w500.webp'), {
      params: Promise.resolve({ file: 'dangers-rechaud-gaz.w500.webp' }),
    });
    expect(response.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
