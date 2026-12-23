/**
 * The link of a product or of a list of products to its shop (PCARD-01, SEL-04), kept as the shop gives it: the button of
 * its menu, or a plain link (`plain`, the name of a list). It carries the
 * code of the product, its shop, whether the shop is an affiliate, the place of the link, the list it opens or belongs
 * to, and whether it opens that list, in `data-mva-*`, which the measure of the audience reads at the click (ANA-04).
 * Only the link of an affiliate shop is sponsored (AFF-01).
 */
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import type { ReactNode } from 'react';
import { partnerAttributes } from '@/articles/partner-attributes';

/** Where the link is; the measure names the place after it (ANA-04). */
export type PartnerPlace = 'article-text' | 'selection-row' | 'in-text' | 'in-text-selection';

type Properties = {
  href: string;
  shop: string | null;
  /** AFF-01: the shop pays a commission: the link is a partner link. */
  affiliate: boolean;
  code: string | null;
  place: PartnerPlace;
  /** SEL-04: the code of the list that the link opens. */
  selection?: string;
  /** SEL-04: the link opens the list itself, not one of its products. */
  list?: boolean;
  /** A plain link (the name of a card), without the look of a button. */
  plain?: boolean;
  children: ReactNode;
};

export function PartnerLink({
  href,
  shop,
  affiliate,
  code,
  place,
  selection,
  list = false,
  plain = false,
  children,
}: Properties) {
  const link = { href, ...partnerAttributes({ shop, affiliate, code, place, selection, list }) };
  if (plain) {
    return (
      <Link component="a" color="inherit" {...link}>
        {children}
      </Link>
    );
  }
  return (
    <Button component="a" variant="contained" {...link}>
      {children}
    </Button>
  );
}
