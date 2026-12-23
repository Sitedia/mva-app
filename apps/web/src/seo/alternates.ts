/**
 * TRANS-09, DEC-299: the links of a page to its equivalents in the other languages (`<link rel="alternate" hreflang>`),
 * the French page being also the default one (`x-default`). The selector of the language reads them back in the page.
 */
import {
  LANGUAGES,
  type ContentLanguage,
  type FullLanguage,
  type Language,
  type TranslationItem,
} from '@mva/shared';
import type { Metadata } from 'next';
import { CONTENT_LANGUAGES, homePathOf } from '@/languages/languages';
import { staticPathOf, translationPath, type StaticPage } from '@/languages/language-paths';
import type { TranslatedPages, TranslatedPagesByLanguage } from '@/backend/translated-pages';
import { articlePath, stagePath } from '@/navigation/paths';

/** The path of a page in each language where it exists. */
export type LanguagePaths = Partial<Record<Language, string>>;

type Alternates = NonNullable<Metadata['alternates']>;

/**
 * The `hreflang` links of a page, by language, then `x-default`; none when the page exists in one language only. `root`:
 * the start of the URLs, empty for the metadata (Next.js adds the address of the site), the site for the sitemaps.
 */
export function hreflangsOf(paths: LanguagePaths, root = ''): Record<string, string> | null {
  const languages: Record<string, string> = {};
  for (const language of LANGUAGES) {
    const path = paths[language];
    if (path) languages[language] = `${root}${path}`;
  }
  if (Object.keys(languages).length < 2) return null;
  if (paths.fr) languages['x-default'] = `${root}${paths.fr}`;
  return languages;
}

/** The canonical URL of a page, and its equivalents when it has at least one in another language. */
export function alternatesOf(canonical: string, paths: LanguagePaths): Alternates {
  const languages = hreflangsOf(paths);
  return languages ? { canonical, languages } : { canonical };
}

/** The home page of every language. */
export function homePaths(): LanguagePaths {
  return Object.fromEntries(LANGUAGES.map(language => [language, homePathOf(language)]));
}

/** DEC-326: a stage of the path, the home page filtered on it, in every language. */
export function stagePaths(code: string): LanguagePaths {
  return Object.fromEntries(LANGUAGES.map(language => [language, stagePath(code, language)]));
}

/** A static page (« Qui suis-je ? », the page of Léo, the privacy notice) in every language. */
export function staticPaths(page: StaticPage): LanguagePaths {
  return Object.fromEntries(LANGUAGES.map(language => [language, staticPathOf(language, page)]));
}

/** A numbered sheet: its French page, and each of its published translations. */
export function sheetPaths(source: string, translations: TranslationItem[]): LanguagePaths {
  const paths: LanguagePaths = { fr: articlePath(source) };
  for (const item of translations) {
    if (item.source === source) paths[item.language] = translationPath(item.language, item.code);
  }
  return paths;
}

/**
 * DEC-303: a page of the whole site (a document, a road trip, a photo, a showroom, a list) in French and in each language
 * where the whole site is translated, given the way to build its path.
 */
export function contentPaths(
  build: (language: ContentLanguage) => string,
  isTranslated: IsTranslated = () => true,
): LanguagePaths {
  // The translation is progressive (DEC-303), language by language (DEC-310): a page has its path in French, and in each
  // full language where it is translated.
  const languages = CONTENT_LANGUAGES.filter(
    language => language === 'fr' || isTranslated(language),
  );
  return Object.fromEntries(languages.map(language => [language, build(language)]));
}

/** DEC-303, DEC-310: whether a page of the whole site exists in a full language. */
export type IsTranslated = (language: FullLanguage) => boolean;

/** DEC-310: a page of a section exists in a full language when the pages of that language list its code. */
export function translatedIn(
  pages: TranslatedPagesByLanguage | undefined,
  section: keyof TranslatedPages,
  code: string,
): IsTranslated {
  return language => !!pages?.[language][section].has(code);
}
