/**
 * The numbered sheets of the path (DEC-243): the visible title of a sheet with its number (DEC-253), and the sheets to
 * read after a page (DEC-334).
 */
import type { ArticleItem } from '@mva/shared';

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

const COMPLETE_GEAR_SHEET = 36;
const MATTRESS_SHEET = 12;
const FIRST_SHEET = 1;

/** DEC-399: the sheets to read after the one of a model of car: the gear, the mattress, what a camper car is. */
export const SHEETS_AFTER_CAR = [COMPLETE_GEAR_SHEET, MATTRESS_SHEET, FIRST_SHEET];

/** DEC-399: the sheets to read after a lesson: the one it deepens, then the complete gear list. */
export function sheetsAfterLesson(order: number): number[] {
  return order === COMPLETE_GEAR_SHEET ? [order] : [order, COMPLETE_GEAR_SHEET];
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

/**
 * The numbers of the sheets to read after one: the complete gear list (sheet 36) first, then the next and the
 * previous, without repeating sheet 36 nor showing it under itself.
 */
export function neighboursOf(order: number): number[] {
  const around = [order + 1, order - 1].filter(neighbour => neighbour !== COMPLETE_GEAR_SHEET);
  return order === COMPLETE_GEAR_SHEET ? around : [COMPLETE_GEAR_SHEET, ...around];
}

/** The sheets of the path that have these numbers, in the order asked, without the models of car. */
export function sheetsOfPath<Item extends ArticleItem>(sheets: Item[], orders: number[]): Item[] {
  const byOrder = new Map<number, Item>();
  for (const sheet of sheets) {
    if (sheet.contentType !== 'vehicle' && sheet.order !== null) byOrder.set(sheet.order, sheet);
  }
  return orders.flatMap(order => {
    const match = byOrder.get(order);
    return match ? [match] : [];
  });
}
