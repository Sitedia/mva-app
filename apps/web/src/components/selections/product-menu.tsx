/**
 * The menu of a product linked in the text of an article by `[text](produit:<code>)` (SEL-06, DEC-206): the words of the
 * text open a centered dialog, without leaving the page: the product's own photo when it has one, its name, why it is
 * useful, the button « Voir sur <enseigne> » (a partner link for an affiliate shop only, AFF-01), and the mention of
 * the Amazon Associates program for a product of Amazon. Rendered in a MUI `Dialog` (`ProductPopover`, DEC-336) so
 * that it mutates the DOM and appears in PostHog session recordings. The measure counts its opening (VISIT-08).
 * DEC-252: the words end with a small icon of an external link, since the menu leads to the shop, another site.
 */
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import type { ProductLinkItem, Shop } from '@mva/shared';
import { shopOf } from '@/articles/shops';
import { LoadingImage } from '@/components/articles/loading-image';
import { PartnerLink } from '@/components/articles/partner-link';
import { requestMessages } from '@/messages/request';
import { photoPath } from '@/navigation/paths';
import { ProductPopover } from './product-popover';

export async function ProductMenu({
  link,
  shops,
  children,
}: {
  link: ProductLinkItem;
  shops: Shop[];
  children: ReactNode;
}) {
  const messages = await requestMessages();
  return (
    <ProductPopover code={link.code} label={children} closeLabel={messages.navigation.closeMenu}>
      {link.photo && (
        <Box sx={imageSx}>
          <LoadingImage
            src={photoPath(link.photo.path)}
            alt={link.photo.alt}
            width={1280}
            height={720}
            sizes="(min-width: 400px) 380px, 100vw"
          />
        </Box>
      )}
      <Stack spacing={1.25} sx={{ p: 2.5, ...(!link.photo && { pr: 6 }) }}>
        <Typography sx={{ fontWeight: 500 }}>{link.label ?? link.name}</Typography>
        {link.phrase && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {link.phrase}
          </Typography>
        )}
        <PartnerLink
          href={link.url}
          shop={link.shop}
          affiliate={shopOf(link.url, shops)?.affiliate ?? false}
          code={link.code}
          place="in-text"
        >
          {messages.product.see(link.shop)}
        </PartnerLink>
        {link.shop === 'Amazon' && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {messages.footer.amazonDisclosure}
          </Typography>
        )}
      </Stack>
    </ProductPopover>
  );
}

const imageSx = {
  '& img': {
    display: 'block',
    width: '100%',
    height: 'auto',
    aspectRatio: '16 / 9',
    objectFit: 'cover',
  },
} as const;
