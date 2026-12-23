/**
 * CHAT-07, DEC-254: the products that the site publishes, by code: those of the lists and of the sections of the
 * showrooms (publish-showrooms), each with its purchase link. The site has no product sheet since DEC-242: a product
 * put forward by the chat is one of these, never an article.
 */
import type { PublishShowroomsInput, SelectionProduct } from '@mva/shared';

/** The products of the lists, then of the sections of the showrooms; the first one of a code wins. */
export function publishedProducts(
  published: Pick<PublishShowroomsInput, 'selections' | 'showrooms'>,
): Map<string, SelectionProduct> {
  const products = [
    ...published.selections.flatMap(selection => selection.products),
    // DEC-248: a state stored before the products of the sections has none.
    ...published.showrooms.flatMap(showroom =>
      showroom.sections.flatMap(section => section.products ?? []),
    ),
  ];
  const byCode = new Map<string, SelectionProduct>();
  for (const product of products) {
    if (byCode.has(product.code)) continue;
    // DEC-246, DEC-248: a product stored before its short name and its photo has neither.
    byCode.set(product.code, {
      ...product,
      label: product.label ?? null,
      photo: product.photo ?? null,
    });
  }
  return byCode;
}
