/**
 * SEO-06, DEC-282: JSON-LD serialization escapes `<` as `\u003c` so corpus text can never close the script tag.
 */
import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from './json-ld';

describe('serializeJsonLd (SEO-06, DEC-282)', () => {
  it('escapes every `<` into a unicode escape sequence', () => {
    const serialized = serializeJsonLd({ headline: 'Test </script><script>alert(1)</script>' });
    expect(serialized).not.toContain('<');
    expect(serialized).toContain('\\u003c/script>');
    expect(JSON.parse(serialized)).toEqual({ headline: 'Test </script><script>alert(1)</script>' });
  });
});
