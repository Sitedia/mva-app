/** DEC-405: the addresses not found by Google lead to the page of their topic, in one step. */
import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';
import { NOT_FOUND_REDIRECTS } from './redirects-2026-12-26';
import { gearDestination } from './product-sheets';

describe('the addresses not found by Google (DEC-405)', () => {
  it('answers 301 in one step, before the generic rules', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    for (const { source, destination } of NOT_FOUND_REDIRECTS) {
      const generic = source.replace(/[^/]+$/, ':code');
      const first = redirects.find(rule => rule.source === source || rule.source === generic);
      expect(first).toMatchObject({
        source,
        destination: gearDestination(destination),
        statusCode: 301,
      });
      expect(redirects.some(rule => rule.source === destination)).toBe(false);
    }
  });

  it('names each address once', () => {
    const sources = NOT_FOUND_REDIRECTS.map(rule => rule.source);
    expect(new Set(sources).size).toBe(sources.length);
  });
});
