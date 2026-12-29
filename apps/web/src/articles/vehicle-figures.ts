/**
 * SEO-09 (DEC-353): the figures of a vehicle sheet on its card of `/vehicules`, « Couchage 1,75 à 1,90 m » and
 * « 5 places », and the depth of its boot, the bench up (DEC-431), never a guessed figure.
 */
import type { VehicleFigures } from '@mva/shared';

export type FigureTexts = {
  bedLength: (meters: string) => string;
  bedRange: (shortest: string, longest: string) => string;
  bootDepth: (meters: string) => string;
  seats: (count: number) => string;
};

export function vehicleFigureList(
  figures: VehicleFigures | null,
  texts: FigureTexts,
  locale: string,
): string[] {
  if (!figures) return [];
  const facts: string[] = [];
  const bed = bedFact(figures, texts, locale);
  if (bed) facts.push(bed);
  // An article stored before DEC-431 has no such field.
  if (figures.bootDepth) facts.push(texts.bootDepth(meters(figures.bootDepth, locale)));
  if (figures.seats !== null) facts.push(texts.seats(figures.seats));
  return facts;
}

function bedFact(figures: VehicleFigures, texts: FigureTexts, locale: string): string | null {
  const { bedLengthMin: shortest, bedLengthMax: longest } = figures;
  if (shortest !== null && longest !== null && shortest !== longest)
    return texts.bedRange(meters(shortest, locale), meters(longest, locale));
  const only = shortest ?? longest;
  return only === null ? null : texts.bedLength(meters(only, locale));
}

/** A length in meters with two decimals, in the language of the page (« 1,80 »). */
function meters(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
