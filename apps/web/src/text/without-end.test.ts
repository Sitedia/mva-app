import { describe, expect, it } from 'vitest';
import { withoutEnd } from './without-end';

describe('withoutEnd', () => {
  it('drops the characters of the end only', () => {
    expect(withoutEnd('/guides//', /\//)).toBe('/guides');
    expect(withoutEnd('a: b – (', /[\s:(–—-]/u)).toBe('a: b');
    expect(withoutEnd('same', /\//)).toBe('same');
    expect(withoutEnd('///', /\//)).toBe('');
  });

  it('stays fast on a long run that is not at the end', () => {
    const start = performance.now();
    expect(withoutEnd(`${'/'.repeat(200_000)}a`, /\//)).toHaveLength(200_001);
    expect(performance.now() - start).toBeLessThan(200);
  });
});
