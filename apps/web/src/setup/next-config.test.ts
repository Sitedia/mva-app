import { configSchema } from 'next/dist/server/config-schema';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';

describe('the configuration of Next.js', () => {
  it('PAGE-09: keeps the cache of Next.js off the disk, by a setting that this version still knows', () => {
    expect(nextConfig.experimental?.isrFlushToDisk).toBe(false);
    expect(configSchema.safeParse({ experimental: { isrFlushToDisk: false } }).success).toBe(true);
    expect(configSchema.safeParse({ experimental: { unknownSetting: false } }).success).toBe(false);
  });
});
