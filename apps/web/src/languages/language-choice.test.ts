/**
 * TRANS-11, DEC-299: the page that the selector of the language opens, and the cookie that keeps the choice.
 */
import { describe, expect, it } from 'vitest';
import { languageCookie, switchTarget } from './language-choice';
import { languageOfPath } from './languages';

const ALTERNATES = [
  { hreflang: 'fr', href: 'https://ma-voiture-amenagee.fr/guides-pratiques/matelas' },
  { hreflang: 'en', href: 'https://ma-voiture-amenagee.fr/en/the-mattress' },
  { hreflang: 'x-default', href: 'https://ma-voiture-amenagee.fr/guides-pratiques/matelas' },
];

describe('switchTarget (TRANS-11)', () => {
  it('opens the same page in the chosen language', () => {
    expect(switchTarget('en', ALTERNATES)).toBe('https://ma-voiture-amenagee.fr/en/the-mattress');
    expect(switchTarget('fr', ALTERNATES)).toBe(
      'https://ma-voiture-amenagee.fr/guides-pratiques/matelas',
    );
  });

  it('opens the home page of the language when the page has no equivalent in it', () => {
    expect(switchTarget('de', ALTERNATES)).toBe('/de');
    expect(switchTarget('fr', [])).toBe('/');
  });
});

describe('languageCookie (TRANS-11)', () => {
  it('keeps the choice a year', () => {
    expect(languageCookie('it')).toBe(
      'language=it; Max-Age=31536000; Path=/; SameSite=Lax; Secure',
    );
  });
});

describe('languageOfPath (TRANS-08)', () => {
  it('reads the language from the first segment of the path, French otherwise', () => {
    expect(languageOfPath('/en')).toBe('en');
    expect(languageOfPath('/nl/privacy')).toBe('nl');
    expect(languageOfPath('/')).toBe('fr');
    expect(languageOfPath('/road-trips')).toBe('fr');
    expect(languageOfPath('/english')).toBe('fr');
  });
});
