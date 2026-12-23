/**
 * The choices of the selector of the language (TRANS-11, DEC-299), as plain functions: the page that a language leads
 * to, and the cookie that keeps the choice.
 */
import type { Language } from '@mva/shared';
import { LANGUAGE_COOKIE, LANGUAGE_COOKIE_AGE, homePathOf } from './languages';
import { secureAttribute } from '@/settings/cookie-security';

/** A link `<link rel="alternate" hreflang>` of the page. */
export type Alternate = { hreflang: string; href: string };

/** The same page in the language, read from the alternates of the page, else the home page of the language. */
export function switchTarget(language: Language, alternates: Alternate[]): string {
  return alternates.find(link => link.hreflang === language)?.href ?? homePathOf(language);
}

/** The alternates that the page declares in its `<head>`. */
export function pageAlternates(): Alternate[] {
  const links = document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]');
  return [...links].map(link => ({ hreflang: link.hreflang, href: link.href }));
}

/** TRANS-11: the cookie that keeps the choice a year, for the home page (TRANS-12). */
export function languageCookie(language: Language): string {
  return `${LANGUAGE_COOKIE}=${language}; Max-Age=${LANGUAGE_COOKIE_AGE}; Path=/; SameSite=Lax${secureAttribute()}`;
}
