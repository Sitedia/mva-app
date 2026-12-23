/**
 * The languages of the pages (DEC-299): French at the root, every other language under `/<language>`. The language of
 * a path, the request header and the cookie that carry it, and the native names of the selector.
 */
import {
  FULL_LANGUAGES,
  isForeignLanguage,
  isFullLanguage,
  type ContentLanguage,
  type Language,
} from '@mva/shared';

/** TRANS-08: set by the proxy on every request, read by the layout and the pages on the server. */
export const LANGUAGE_HEADER = 'x-mva-language';

/** TRANS-11, TRANS-12: the language chosen by the visitor, kept a year. */
export const LANGUAGE_COOKIE = 'language';
export const LANGUAGE_COOKIE_AGE = 60 * 60 * 24 * 365;

/** TRANS-11: each language in its own words, in the order of the selector. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  fr: 'Français',
  en: 'English',
  de: 'Deutsch',
  es: 'Español',
  it: 'Italiano',
  nl: 'Nederlands',
  pl: 'Polski',
  pt: 'Português',
};

/** TRANS-08: the language of a path, from its first segment; French when it names no other language. */
export function languageOfPath(pathname: string): Language {
  const first = pathname.split('/', 2)[1];
  return isForeignLanguage(first) ? first : 'fr';
}

/** The home page of a language: `/` in French, `/<language>` otherwise. */
export function homePathOf(language: Language): string {
  return language === 'fr' ? '/' : `/${language}`;
}

/** DEC-303: the languages of the pages of the whole site: French, and the full languages. */
export const CONTENT_LANGUAGES: ContentLanguage[] = ['fr', ...FULL_LANGUAGES];

/** DEC-303: the language of the content of a page of a language: its own in a full language, else French. */
export function contentLanguageOf(language: Language): ContentLanguage {
  return isFullLanguage(language) ? language : 'fr';
}
