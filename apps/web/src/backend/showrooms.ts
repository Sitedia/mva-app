/**
 * The reads of the showrooms of « Showrooms » (SHOW-05, SHOW-06): `list-showrooms` and `get-showroom`, cached 60
 * seconds like the articles (PAGE-02), and the pages of their products found in them (SHOW-12).
 */
import 'server-only';
import {
  getShowroomAnswer,
  listShowroomsAnswer,
  type ContentLanguage,
  type GetShowroomAnswer,
  type ShowroomItem,
  type ShowroomProductItem,
} from '@mva/shared';
import { inLanguage, readArticles } from './call-site';

/** SHOW-05: the published showrooms, in the order of the menu. */
export async function listShowrooms(language: ContentLanguage = 'fr'): Promise<ShowroomItem[]> {
  const answer = await readArticles(
    '/queries/list-showrooms',
    inLanguage(language),
    listShowroomsAnswer,
  );
  return answer?.items ?? [];
}

/** SHOW-08: the showroom of this code, or null for another code. */
export async function showroomOf(
  code: string,
  language: ContentLanguage = 'fr',
): Promise<GetShowroomAnswer | null> {
  const items = await listShowrooms(language);
  const isShowroom = items.some(item => item.code === code);
  return isShowroom
    ? readArticles('/queries/get-showroom', { code, ...inLanguage(language) }, getShowroomAnswer)
    : null;
}

/** SHOW-12: a product of a showroom, with its showroom and its neighbours in the order of the showroom. */
export type ProductPage = {
  product: ShowroomProductItem;
  showroom: GetShowroomAnswer;
  previous: ShowroomProductItem | null;
  next: ShowroomProductItem | null;
};

/**
 * SHOW-12, DEC-339: the products of every showroom, each with its page `/tests-materiel/<code>`, in the order of the
 * menu then of the showroom; a product of two showrooms has the page of the first.
 */
export async function listProductPages(language: ContentLanguage = 'fr'): Promise<ProductPage[]> {
  const items = await listShowrooms(language);
  const showrooms = await Promise.all(items.map(item => showroomOf(item.code, language)));
  const pages = showrooms.flatMap(showroom => (showroom ? pagesOf(showroom) : []));
  // A product of two showrooms keeps the page of the first.
  return pages.filter(
    (page, index) => pages.findIndex(other => other.product.code === page.product.code) === index,
  );
}

/** SHOW-12: the pages of the products of a showroom, each with its neighbours in the showroom. */
function pagesOf(showroom: GetShowroomAnswer): ProductPage[] {
  const products = showroom.sections.flatMap(section => section.products);
  return products.map((product, index) => ({
    product,
    showroom,
    previous: products[index - 1] ?? null,
    next: products[index + 1] ?? null,
  }));
}

/** SHOW-12: the page of the product of this code, or null. */
export async function productPageOf(
  code: string,
  language: ContentLanguage = 'fr',
): Promise<ProductPage | null> {
  const pages = await listProductPages(language);
  return pages.find(page => page.product.code === code) ?? null;
}
