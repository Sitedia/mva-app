/**
 * The texts of the travels in the language of a page (DEC-303): French, or a language where the whole site is
 * translated. The terms of use of the photos stay French (`PHOTO_TERMS`).
 */
import type { ContentLanguage } from '@mva/shared';
import { travelMessages as de } from './travels.de';
import { travelMessages as en } from './travels.en';
import { travelMessages as es } from './travels.es';
import { travelMessages as fr, type TravelMessages } from './travels.fr';
import { travelMessages as it } from './travels.it';
import { travelMessages as nl } from './travels.nl';
import { travelMessages as pl } from './travels.pl';
import { travelMessages as pt } from './travels.pt';

const TRAVEL_MESSAGES: Record<ContentLanguage, TravelMessages> = { fr, en, es, de, it, nl, pl, pt };

export function travelMessagesOf(language: ContentLanguage): TravelMessages {
  return TRAVEL_MESSAGES[language];
}
