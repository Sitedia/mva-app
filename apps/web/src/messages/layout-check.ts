/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418) in the language of a page.
 */
import type { Language } from '@mva/shared';
import { layoutCheckMessages as de } from './layout-check.de';
import { layoutCheckMessages as en } from './layout-check.en';
import { layoutCheckMessages as es } from './layout-check.es';
import { layoutCheckMessages as fr, type LayoutCheckMessages } from './layout-check.fr';
import { layoutCheckMessages as it } from './layout-check.it';
import { layoutCheckMessages as nl } from './layout-check.nl';
import { layoutCheckMessages as pl } from './layout-check.pl';
import { layoutCheckMessages as pt } from './layout-check.pt';

const LAYOUT_CHECK_MESSAGES: Record<Language, LayoutCheckMessages> = {
  fr,
  en,
  es,
  de,
  it,
  nl,
  pl,
  pt,
};

export function layoutCheckMessagesOf(language: Language): LayoutCheckMessages {
  return LAYOUT_CHECK_MESSAGES[language];
}
