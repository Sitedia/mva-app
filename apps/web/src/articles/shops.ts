/**
 * The shops of the product links (SHOW-03, AFF-01, DEC-169): the shop of a link, found by its domain, says how the
 * site labels it. Only an affiliate shop earns a commission: its link is a partner link, `rel="sponsored"`; a link to
 * another shop is a plain link to that shop. A recommended shop (Amazon, Decathlon) is the one whose products the text
 * and the lists recommend (DEC-206).
 */
import { shopOf, type Shop } from '@mva/shared';

export { shopOf };

/** AFF-02: the table used until the corpus publishes its own: Amazon alone is an affiliate. */
export const FALLBACK_SHOPS: Shop[] = [
  {
    name: 'Amazon',
    domains: ['amazon.fr', 'amzn.to', 'amzn.eu', 'link.amazon'],
    affiliate: true,
    recommended: true,
  },
  { name: 'Decathlon', domains: ['decathlon.fr'], affiliate: false, recommended: true },
];

export const AFFILIATE_RELATION = 'sponsored nofollow noopener noreferrer';
export const SHOP_RELATION = 'noopener noreferrer';

/** The `rel` of a link that leaves the site, or null for a link of the site. */
export function relationOf(url: string, shops: Shop[]): string | null {
  if (!url.startsWith('https://')) return null;
  return shopOf(url, shops)?.affiliate ? AFFILIATE_RELATION : SHOP_RELATION;
}
