/**
 * The texts of the pages of the author (AUTH-01, DEC-380) in the language of a page.
 */
import type { Language } from '@mva/shared';
import { authorMessages as de } from './author.de';
import { authorMessages as en } from './author.en';
import { authorMessages as es } from './author.es';
import { authorMessages as fr, type AuthorMessages } from './author.fr';
import { authorMessages as it } from './author.it';
import { authorMessages as nl } from './author.nl';
import { authorMessages as pl } from './author.pl';
import { authorMessages as pt } from './author.pt';

const AUTHOR_MESSAGES: Record<Language, AuthorMessages> = { fr, en, es, de, it, nl, pl, pt };

export function authorMessagesOf(language: Language): AuthorMessages {
  return AUTHOR_MESSAGES[language];
}
