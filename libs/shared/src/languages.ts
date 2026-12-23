/**
 * The languages of the site (DEC-299): French at the root, the other languages under /<language>. The knowledge stays
 * in French; the 47 numbered sheets, the home page, the page of Léo, « Qui suis-je ? » and the privacy notice are
 * translated.
 */
import { z } from 'zod';

/** French first, then the order of the language selector. */
export const LANGUAGES = ['fr', 'en', 'de', 'es', 'it', 'nl', 'pl', 'pt'] as const;
export type Language = (typeof LANGUAGES)[number];

export const FOREIGN_LANGUAGES = ['en', 'de', 'es', 'it', 'nl', 'pl', 'pt'] as const;
export type ForeignLanguage = (typeof FOREIGN_LANGUAGES)[number];

/**
 * DEC-303: the languages where the whole site is translated (the base documentaire, the vehicles, the road trips, the
 * photos, the testimonies, the showrooms); the other foreign languages have the numbered sheets only.
 */
export const FULL_LANGUAGES = ['en', 'es', 'de', 'it', 'nl', 'pl', 'pt'] as const;
export type FullLanguage = (typeof FULL_LANGUAGES)[number];

/** DEC-303: the language of a publication or a page of the whole site: French, or a full language. */
export type ContentLanguage = 'fr' | FullLanguage;

export const language = z.enum(LANGUAGES);
export const foreignLanguage = z.enum(FOREIGN_LANGUAGES);

/** DEC-303: the field `language` of the commands and the queries of the whole site; French when absent. */
export const contentLanguage = z.enum(['fr', ...FULL_LANGUAGES]).default('fr');

/**
 * DEC-325: the full languages where a page exists, sent by the corpus with the page in every language, so that the page
 * writes its `hreflang` links without reading any list; its French page always exists. None from an older corpus.
 */
export const pageLanguages = z.array(z.enum(FULL_LANGUAGES)).max(FULL_LANGUAGES.length).default([]);

export function isForeignLanguage(value: string | undefined): value is ForeignLanguage {
  return (FOREIGN_LANGUAGES as readonly string[]).includes(value ?? '');
}

export function isFullLanguage(value: string | undefined): value is FullLanguage {
  return (FULL_LANGUAGES as readonly string[]).includes(value ?? '');
}
