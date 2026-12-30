/** PAGE-13: the sentences of a plain text, in the rules of its language, without the spaces between them. */
import type { Language } from '@mva/shared';

export function sentencesOf(text: string, language: Language): string[] {
  const segments = new Intl.Segmenter(language, { granularity: 'sentence' }).segment(text);
  return Array.from(segments, ({ segment }) => segment.trim()).filter(sentence => sentence !== '');
}
