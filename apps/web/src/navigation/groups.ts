/**
 * The one list of the navigation (NAV-05, DEC-334): the entries of the menu, each a link, and for « Mon matériel » the
 * links of its showrooms, in the order of the side bar before DEC-334 (DEC-262, DEC-269, DEC-278).
 */
import type { Language } from '@mva/shared';
import { staticPathOf } from '@/languages/language-paths';
import { contentLanguageOf, homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { PATHS, sectionPath } from './paths';

export type NavigationLink = { label: string; path: string };

/** A link, with the links of its group if it has some. */
export type NavigationEntry = NavigationLink & { links?: NavigationLink[] };

/**
 * DEC-186, DEC-206: « Mon matériel » holds the showrooms, in their order. DEC-299: the labels in the language of the
 * page; the sheets, Léo and « Qui suis-je ? » in that language, the rest in French, except in a language where the whole
 * site is translated (DEC-303). The checklist has its button in the bar (GLIST-09).
 */
export function navigationEntries(
  showrooms: NavigationLink[],
  language: Language = 'fr',
): NavigationEntry[] {
  const text = messagesOf(language).navigation;
  const content = contentLanguageOf(language);
  return [
    { label: text.home, path: homePathOf(language) },
    { label: text.chat, path: staticPathOf(language, 'chat') },
    { label: text.vehicles, path: sectionPath(content, 'vehicles') },
    { label: text.travels, path: sectionPath(content, 'roadtrips') },
    {
      label: text.showrooms,
      path: sectionPath(content, 'gear'),
      ...(showrooms.length > 0 && { links: showrooms }),
    },
    { label: text.about, path: staticPathOf(language, 'about') },
    { label: text.documents, path: sectionPath(content, 'knowledge') },
    // STUDY-01, DEC-409: the case studies are in French only.
    ...(language === 'fr' ? [{ label: text.studies, path: PATHS.studies }] : []),
  ];
}

/**
 * NAV-02 (DEC-229, DEC-262): the menu in sections apart from one another, without a label: the links of a group, named by
 * themselves (« Mon matériel Amazon »), make their own section, so that a plain link that follows never reads as one of
 * them.
 */
export function menuSections(entries: NavigationEntry[]): NavigationLink[][] {
  const sections: NavigationLink[][] = [];
  let isAfterGroup = true;
  for (const { label, path, links } of entries) {
    if (links) {
      sections.push(links);
      isAfterGroup = true;
    } else if (isAfterGroup) {
      sections.push([{ label, path }]);
      isAfterGroup = false;
    } else sections.at(-1)?.push({ label, path });
  }
  return sections;
}

/** NAV-05: the link of the current page: same path, without a query (a filtered list isn't another page). */
export function isCurrentLink(pathname: string, path: string): boolean {
  return !path.includes('?') && pathname === path;
}
