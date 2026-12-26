/** The numbers of the sentence « Sources et méthode » (METH-01); one at 0 leaves the sentence. */
export type MethodCounts = {
  notions: number;
  experiences: number;
  testimonies: number;
  measures: number;
  sources: number;
};

/** METH-01: what the page is, for the first word of the sentence. */
export type MethodPageKind = 'sheet' | 'lesson' | 'page' | 'study';

/** « Cette fiche est tirée de A, de B et de C, appuyés sur D. », the parts at 0 (`''`) left out. */
export function methodSentence(
  locale: string,
  start: string,
  parts: string[],
  sources: string,
): string {
  const list = new Intl.ListFormat(locale, { type: 'conjunction' }).format(parts.filter(Boolean));
  return `${start} ${list}${sources && `, ${sources}`}.`;
}

/** The words of a number, `''` at 0. */
export function counted(count: number, one: string, several: (count: number) => string): string {
  if (count === 0) return '';
  return count === 1 ? one : several(count);
}
