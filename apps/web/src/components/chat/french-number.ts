/**
 * DEC-237: the size of the knowledge of the assistant, and its numbers written in French, for the server and the
 * browser alike; DEC-299: or in the language of the page.
 */
export type KnowledgeSize = { concepts: number; testimonies: number; relations: number };

/** A number in the language of a locale (`fr-FR`), its thousands apart (« 1 217 »). */
export function localNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { useGrouping: 'always' }).format(value);
}

/** A number in French. */
export function frenchNumber(value: number): string {
  return localNumber(value, 'fr-FR');
}

/** DEC-362: « plus de 4 300 notions »: a size that grows every day, rounded down to the hundred (to the ten below 1 000). */
export function roundedDown(value: number): number {
  const step = value < 1000 ? 10 : 100;
  return Math.floor(value / step) * step;
}
