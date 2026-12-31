import { configSchema } from 'next/dist/server/config-schema';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';

describe('the configuration of Next.js', () => {
  it('PAGE-09: keeps the cache of Next.js off the disk, by a setting that this version still knows', () => {
    expect(nextConfig.experimental?.isrFlushToDisk).toBe(false);
    expect(configSchema.safeParse({ experimental: { isrFlushToDisk: false } }).success).toBe(true);
    expect(configSchema.safeParse({ experimental: { unknownSetting: false } }).success).toBe(false);
  });

  it('IMG-09: keeps the photo of the author out of the search engines, at both of its addresses', async () => {
    const rules = (await nextConfig.headers?.()) ?? [];
    const hidden = rules.filter(({ headers }) =>
      headers.some(({ key, value }) => key === 'X-Robots-Tag' && value === 'noindex'),
    );
    expect(hidden.map(({ source }) => source)).toEqual([
      String.raw`/_next/static/media/:file(author-portrait\..*)`,
      '/_next/image',
    ]);
    const query = hidden[1]?.has?.[0];
    const isHidden = (url: string) => new RegExp(`^${query?.value}$`).test(url);
    expect(isHidden('/_next/static/media/author-portrait.0abc123.webp')).toBe(true);
    expect(isHidden('/_next/static/media/fallback.0abc123.webp')).toBe(false);
  });
});
