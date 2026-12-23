/**
 * The attributes of a link to a shop (AFF-01, ANA-04): a new tab, the `rel` of the shop (sponsored for an affiliate
 * shop), and the `data-mva-*` that the measure of the audience reads at the click. One function for `PartnerLink` and
 * for the tile of a kit in a text (TILE-01), so that no link to a shop is built twice.
 */
import { AFFILIATE_RELATION, SHOP_RELATION } from './shops';

export type PartnerAttributes = {
  shop: string | null;
  affiliate: boolean;
  code: string | null;
  place: string;
  selection?: string | undefined;
  list?: boolean;
};

export function partnerAttributes({
  shop,
  affiliate,
  code,
  place,
  selection,
  list = false,
}: PartnerAttributes): Record<string, string> {
  return {
    target: '_blank',
    rel: affiliate ? AFFILIATE_RELATION : SHOP_RELATION,
    'data-mva-product': code ?? '',
    'data-mva-shop': shop ?? '',
    'data-mva-affiliate': String(affiliate),
    'data-mva-place': place,
    ...(selection && { 'data-mva-selection': selection }),
    'data-mva-target': list ? 'selection' : 'product',
  };
}
