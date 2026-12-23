/**
 * CHAT-36 (DEC-267): a text of the model whose accented letters came back as control characters is mangled.
 */
import { describe, expect, it } from 'vitest';
import { hasMangledText } from '../src/knowledge/mangled-text.js';

describe('hasMangledText (CHAT-36, DEC-267)', () => {
  it('finds the accented letters that lost their high bits, and the replacement character', () => {
    expect(hasMangledText(['Un si\0ge arri\0re'])).toBe(true);
    expect(hasMangledText(['Un am\tnagement enti\bre'])).toBe(true);
    expect(hasMangledText(['Une r\u{FFFD}ponse'])).toBe(true);
    expect(hasMangledText(['Une réponse.', 'Pr\0voyez-vous ?'])).toBe(true);
  });

  it('keeps a text with its accents, its line feeds, and its tabs', () => {
    expect(
      hasMangledText(['Un siège arrière à rabattre.\n\n- **Le matelas** :\tun été doux.']),
    ).toBe(false);
    expect(hasMangledText([])).toBe(false);
  });
});
