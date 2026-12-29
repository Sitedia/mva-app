/** DEC-433: a translated sheet whose address changed leads to its new address, in one step. */
import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';
import { RENAMED_TRANSLATIONS } from './redirects-renamed-guides';

describe('the translated sheets whose address changed (DEC-433)', () => {
  it('answers 301 in one step, in the same language', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    for (const { source, destination } of RENAMED_TRANSLATIONS) {
      expect(redirects.find(rule => rule.source === source)).toMatchObject({
        destination,
        statusCode: 301,
      });
      expect(redirects.some(rule => rule.source === destination)).toBe(false);
      expect(destination.slice(0, 4)).toBe(source.slice(0, 4));
    }
  });
});
