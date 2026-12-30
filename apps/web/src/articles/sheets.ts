/**
 * The numbered sheets of the path (DEC-243): the visible title of a sheet with its number (DEC-253), and the sheets to
 * read after a page (DEC-334).
 */
import type { ArticleItem, TranslationItem } from '@mva/shared';

/** DEC-253: the `<h1>` of a numbered sheet, « 17. <title> »; the title of the document and the shares keep no number. */
export function numberedTitle(title: string, order: number | null): string {
  return order === null ? title : `${order}. ${title}`;
}

/** DEC-243: the sheets of the path in its order, without the models of car; an article without a rank comes last. */
export function sheetsInOrder(articles: ArticleItem[]): ArticleItem[] {
  return articles
    .filter(item => item.contentType !== 'vehicle')
    .toSorted((first, second) => (first.order ?? 1000) - (second.order ?? 1000));
}

/** A sheet to read: its rank in the path, or its French code, which stays the same when the sheets are renumbered. */
export type SheetToRead = number | string;

const COMPLETE_GEAR_SHEET = 'equipement-complet-road-trip';
const MATTRESS_SHEET = 'choisir-matelas';
const FIRST_SHEET = 'voiture-amenagee-definition';

/** DEC-399: the sheets to read after the one of a model of car: the gear, the mattress, what a camper car is. */
export const SHEETS_AFTER_CAR = [COMPLETE_GEAR_SHEET, MATTRESS_SHEET, FIRST_SHEET];

/** DEC-399: the sheets to read after a lesson: the one it deepens, then the complete gear list. */
export function sheetsAfterLesson(order: number): SheetToRead[] {
  return [order, COMPLETE_GEAR_SHEET];
}

/** The French code of a sheet, translated or not. */
export function frenchCodeOf(sheet: ArticleItem | TranslationItem): string {
  return 'source' in sheet ? sheet.source : sheet.code;
}

/**
 * DEC-399: the cars before and after one, by brand then by model (the order of their codes), the last one leading back
 * to the first, so that every car is linked from two others.
 */
export function carsAround<Item extends ArticleItem>(
  sheets: Item[],
  code: string,
  frenchCodeOf: (sheet: Item) => string,
): Item[] {
  const cars = sheets
    .filter(item => item.contentType === 'vehicle')
    .toSorted((first, second) => frenchCodeOf(first).localeCompare(frenchCodeOf(second)));
  const index = cars.findIndex(car => frenchCodeOf(car) === code);
  if (index === -1) return [];
  const around = [cars.at(index - 1), cars[(index + 1) % cars.length]];
  return [...new Set(around)].filter(car => car !== undefined && car !== cars[index]) as Item[];
}

/** DEC-439: the next sheet of the path and the previous one, « Passer à la fiche suivante ». */
export function sheetsAround(order: number): SheetToRead[] {
  return [order + 1, order - 1];
}

/** DEC-439: the sheet to read besides the path: the complete gear list, never shown under itself. */
export function sheetsAfterSheet(frenchCode: string): SheetToRead[] {
  return frenchCode === COMPLETE_GEAR_SHEET ? [] : [COMPLETE_GEAR_SHEET];
}

/** The sheets of the path asked for, in this order, each one once, without the models of car. */
export function sheetsOfPath<Item extends ArticleItem | TranslationItem>(
  sheets: Item[],
  reads: SheetToRead[],
): Item[] {
  const path = sheets.filter(sheet => sheet.contentType !== 'vehicle' && sheet.order !== null);
  const found = reads.map(read =>
    path.find(sheet => (typeof read === 'number' ? sheet.order : frenchCodeOf(sheet)) === read),
  );
  return [...new Set(found)].filter(sheet => sheet !== undefined);
}
