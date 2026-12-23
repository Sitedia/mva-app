/**
 * The paths of the translated pages (DEC-299, TRANS-08): the home page of each language, its static pages under
 * the slugs of its messages, and its sheets under their translated slugs. French keeps the paths of `PATHS`.
 */
import type { ForeignLanguage, Language, TranslationItem } from '@mva/shared';
import type { SectionKey } from '@/messages/fr';
import { messagesOf } from '@/messages/all';
import { PATHS, articlePath } from '@/navigation/paths';
import { languageOfPath } from './languages';

/** AUTH-01, DEC-380: the pages of the author, linked to one another at their top. */
export type AuthorPage = 'about' | 'architect' | 'services' | 'partners' | 'contact';

export const AUTHOR_PAGES: AuthorPage[] = ['about', 'architect', 'services', 'partners', 'contact'];

export type StaticPage = AuthorPage | 'chat' | 'gearList' | 'privacy';

export const STATIC_PAGES: StaticPage[] = [...AUTHOR_PAGES, 'chat', 'gearList', 'privacy'];

export function staticPathOf(language: Language, page: StaticPage): string {
  return language === 'fr' ? PATHS[page] : `/${language}/${messagesOf(language).slugs[page]}`;
}

/** The static page of a language that a slug names, if any. */
export function staticPageOf(language: Language, slug: string): StaticPage | undefined {
  const { slugs } = messagesOf(language);
  return STATIC_PAGES.find(page => slugs[page] === slug);
}

const SECTIONS: SectionKey[] = ['knowledge', 'roadtrips', 'photos', 'vehicles', 'gear'];

/** DEC-303: the section of the whole site that a slug names in a language, if any: `knowledge`, `road-trips`… */
export function sectionOf(language: Language, slug: string): SectionKey | undefined {
  const { slugs } = messagesOf(language);
  return SECTIONS.find(section => slugs[section] === slug);
}

/** A translated sheet, `/<language>/<translated slug>`. */
export function translationPath(language: ForeignLanguage, code: string): string {
  return `/${language}/${code}`;
}

/** DEC-303: the translated slug of each French sheet of a language, by the code of the French sheet. */
export type SheetSlugs = ReadonlyMap<string, string>;

export function sheetSlugsOf(
  language: ForeignLanguage,
  translations: TranslationItem[],
): SheetSlugs {
  const items = translations.filter(item => item.language === language);
  return new Map(items.map(item => [item.source, item.code]));
}

/**
 * DEC-303: the page of a French sheet in the language of a page: its translation when the language has one, else the
 * French sheet itself.
 */
export function sheetPath(language: Language, code: string, slugs: SheetSlugs): string {
  if (language === 'fr') return articlePath(code);
  const slug = slugs.get(code);
  return slug ? translationPath(language, slug) : articlePath(code);
}

/**
 * CONF-11, DEC-299: the page that a warning of the panel « Sécurité » links to: `/<slug>` is a French guide, and a
 * translated answer may link to a translated sheet, `/<language>/<slug>`, kept as it is.
 */
export function warningPath(link: string): string {
  return languageOfPath(link) === 'fr' ? articlePath(link.slice(1)) : link;
}
