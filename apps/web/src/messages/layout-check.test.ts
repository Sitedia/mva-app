/** CHECK-04, DEC-418: the texts of « Vérifier mon aménagement » in every language. */
import { LANGUAGES, type Language } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { layoutCheckMessagesOf } from './layout-check';

const FRANCE: Record<Language, RegExp> = {
  fr: /En France/i,
  en: /In France/i,
  de: /In Frankreich/i,
  es: /En Francia/i,
  it: /In Francia/i,
  nl: /In Frankrijk/i,
  pl: /We Francji/i,
  pt: /Em França/i,
};

describe('the texts of « Vérifier mon aménagement »', () => {
  it('fit in a result of Google: 60 characters for the title, 160 for the description', () => {
    for (const language of LANGUAGES) {
      const { metaTitle, description } = layoutCheckMessagesOf(language);
      expect(metaTitle.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(160);
    }
  });

  it('say « in France » in each rule of law', () => {
    for (const language of LANGUAGES) {
      const { points } = layoutCheckMessagesOf(language);
      for (const code of ['B10', 'C5', 'D1', 'D2', 'D6', 'D7', 'G1', 'G4', 'G5'] as const) {
        expect(`${points[code].why} ${points[code].instead}`).toMatch(FRANCE[language]);
      }
    }
  });

  it('CHECK-04: give no mark and no percentage in the result', () => {
    for (const language of LANGUAGES) {
      const { notice, nothingToFix, resultTitle, done } = layoutCheckMessagesOf(language);
      expect(`${notice} ${nothingToFix} ${resultTitle} ${done}`).not.toMatch(/%|\d/);
    }
  });
});
