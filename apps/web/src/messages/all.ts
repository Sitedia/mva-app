/**
 * The messages of every language (DEC-299), for the server and the browser alike: they hold functions, so a page never
 * sends them to the browser; each side picks the messages of the language of the page here.
 */
import type { Language } from '@mva/shared';
import { messages as de } from './de';
import { messages as en } from './en';
import { messages as es } from './es';
import { messages as fr, type Messages } from './fr';
import { messages as it } from './it';
import { messages as nl } from './nl';
import { messages as pl } from './pl';
import { messages as pt } from './pt';

const MESSAGES: Record<Language, Messages> = { fr, en, de, es, it, nl, pl, pt };

export function messagesOf(language: Language): Messages {
  return MESSAGES[language];
}
