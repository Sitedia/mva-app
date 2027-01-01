/**
 * The read of « Mes tests matériel » (SHOW-05, SHOW-06, DEC-448): the first showroom that the corpus publishes, cached
 * 60 seconds like the articles (PAGE-02), and the pages of its products (SHOW-12, DEC-449).
 */
import 'server-only';
import {
  getShowroomAnswer,
  listShowroomsAnswer,
  type ContentLanguage,
  type GetShowroomAnswer,
  type ShowroomProductItem,
} from '@mva/shared';
import { inLanguage, readArticles } from './call-site';

/** DEC-448: the gear of the author, or null before its publication in the language. */
export async function readGear(language: ContentLanguage): Promise<GetShowroomAnswer | null> {
  const list = await readArticles(
    '/queries/list-showrooms',
    inLanguage(language),
    listShowroomsAnswer,
  );
  const code = list?.items[0]?.code;
  return code
    ? readArticles('/queries/get-showroom', { code, ...inLanguage(language) }, getShowroomAnswer)
    : null;
}

/** DEC-448: the section of the rest of the gear, which the corpus sends for Léo alone (CHAT-07). */
const REST_OF_GEAR = 'autres';

/** SECT-02: the sections that the site shows, in their order; none without a backend. */
export function shownSections(gear: GetShowroomAnswer | null): GetShowroomAnswer['sections'] {
  return (gear?.sections ?? []).filter(section => section.category !== REST_OF_GEAR);
}

/** SHOW-12: a product of the list, with the languages of its page and its neighbours in the order of the list. */
export type ProductPage = {
  product: ShowroomProductItem;
  languages: GetShowroomAnswer['languages'];
  previous: ShowroomProductItem | null;
  next: ShowroomProductItem | null;
};

/** SHOW-12, DEC-449: the products of the list, each with its page `/tests-materiel/<code>`. */
export async function listProductPages(language: ContentLanguage): Promise<ProductPage[]> {
  const gear = await readGear(language);
  const products = shownSections(gear).flatMap(section => section.products);
  return products.map((product, index) => ({
    product,
    languages: gear?.languages ?? [],
    previous: products[index - 1] ?? null,
    next: products[index + 1] ?? null,
  }));
}

/** SHOW-12: the page of the product of this code, or null for a product out of the list. */
export async function productPageOf(
  code: string,
  language: ContentLanguage,
): Promise<ProductPage | null> {
  const pages = await listProductPages(language);
  return pages.find(page => page.product.code === code) ?? null;
}
