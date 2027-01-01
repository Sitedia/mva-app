/**
 * The one list of the navigation (NAV-05, DEC-334): the entries of the menu, each a link, in the order of the side bar before DEC-334 (DEC-262, DEC-269, DEC-278).
 */
import type { Language } from '@mva/shared';
import { staticPathOf } from '@/languages/language-paths';
import { contentLanguageOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { sectionPath } from './paths';

export type NavigationLink = { label: string; path: string };

/**
 * DEC-448: « Mes tests matériel » is one page, so one link. DEC-299: the labels in the language of the
 * page; the sheets, Léo and « Qui suis-je ? » in that language, the rest in French, except in a language where the whole
 * site is translated (DEC-303). The checklist has its button in the bar (GLIST-09).
 */
export function navigationEntries(language: Language = 'fr'): NavigationLink[] {
  const text = messagesOf(language).navigation;
  const content = contentLanguageOf(language);
  return [
    { label: text.home, path: staticPathOf(language, 'sheets') },
    { label: text.chat, path: staticPathOf(language, 'chat') },
    { label: text.layoutCheck, path: staticPathOf(language, 'layoutCheck') },
    { label: text.vehicles, path: sectionPath(content, 'vehicles') },
    { label: text.travels, path: sectionPath(content, 'roadtrips') },
    { label: text.gear, path: sectionPath(content, 'gear') },
    { label: text.about, path: staticPathOf(language, 'about') },
    { label: text.documents, path: sectionPath(content, 'knowledge') },
  ];
}

/** NAV-05: the link of the current page: same path, without a query (a filtered list isn't another page). */
export function isCurrentLink(pathname: string, path: string): boolean {
  return !path.includes('?') && pathname === path;
}
