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

/**
 * The numbers of the sheets to read after one: the complete gear list (sheet 36) first, then the previous and the
 * next, without repeating sheet 36 nor showing it under itself.
 */
export function neighboursOf(order: number): number[] {
  const around = [order - 1, order + 1].filter(neighbour => neighbour !== COMPLETE_GEAR_SHEET);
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
