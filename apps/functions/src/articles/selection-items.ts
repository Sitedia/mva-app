/**
 * The lists of products of a page read again (SEL-02): the codes that a page carries become the lists published with
 * the showrooms, in the order of the codes; a code that no published list carries is left out silently, so that a page
 * never waits for the publication of its lists.
 */
import type {
  ContentLanguage,
  ProductLink,
  ProductLinkItem,
  PublishedSelection,
  SelectionItem,
} from '@mva/shared';
import { readShowrooms } from '../firestore/publications.js';

/** The published lists of these codes, in their order. */
export function selectionItemsOf(
  codes: string[],
  published: PublishedSelection[],
): SelectionItem[] {
  const byCode = new Map(published.map(selection => [selection.code, selection]));
  return codes
    .map(code => byCode.get(code))
    .filter(selection => selection !== undefined)
    .map(({ about: _about, ...item }) => ({
      ...item,
      // DEC-213: a list stored before the guides of the kits has no `article`.
      article: item.article ?? null,
      // DEC-221: a list stored before the illustrated cards has no `image`.
      image: item.image ?? null,
      // DEC-249: a list stored before the photos of the kits has no `photo`.
      photo: item.photo ?? null,
    }));
}

/** Reads the published lists, then keeps those of these codes. */
export async function readSelectionItems(
  language: ContentLanguage,
  codes: string[],
): Promise<SelectionItem[]> {
  if (codes.length === 0) return [];
  const { selections } = await readShowrooms(language);
  return selectionItemsOf(codes, selections);
}

/** SEL-03: the products linked in a page, each with its lists read again (an article, a document). */
export function productLinksOf(
  links: ProductLink[],
  selections: PublishedSelection[],
): ProductLinkItem[] {
  return links.map(link => ({
    ...link,
    selections: selectionItemsOf(link.selections, selections),
  }));
}
