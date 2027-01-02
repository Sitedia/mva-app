/**
 * TILE-01 (DEC-223): a tile in the text of an article, a link alone in its paragraph. A tile of an article or of a road
 * trip is the item of its list (`ContentCard`). A tile of a kit or of a product (DEC-225, DEC-334) is a card with a thin line: its own
 * photo, large, when it has one, never an image that would pass for the product; its title, its sentence, the button
 * « Voir sur <shop> » (a look only: the whole tile is the link), then the mention of a partner link (AFF-01: before the
 * click). It opens its shop with the attributes of a partner link, counted by its place (ANA-04). The same tiles stand
 * in the answers of the chat, on the page of a photo, and under a road trip.
 */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import type {
  ArticleItem,
  PhotoItem,
  ProductLinkItem,
  RoadtripItem,
  SelectionItem,
  SelectionProductItem,
  Shop,
} from '@mva/shared';
import { partnerAttributes } from '@/articles/partner-attributes';
import { shopOf } from '@/articles/shops';
import { articleCard, kitImage, roadtripCard } from '@/components/cards/card-items';
import { ContentCard, type CardImage, type CardItem } from '@/components/cards/content-card';
import { contentLanguageOf } from '@/languages/languages';
import { requestLanguage, requestMessages } from '@/messages/request';
import { UsageLine } from '@/components/showrooms/usage-line';
import { photoPath, sectionPath } from '@/navigation/paths';
import { LoadingImage } from './loading-image';

function Tile({ kind, children }: { kind: string; children: ReactNode }) {
  return (
    // The text of an article sets the margins of its headings and paragraphs: a tile keeps its own.
    <Box data-mva-tile={kind} sx={{ '& h3': { typography: 'h3' } }}>
      {children}
    </Box>
  );
}

/**
 * DEC-245: the tile of an article shows the photo that opens it, as its item in the list of the sheets. `href`: DEC-299, the page
 * of a translated sheet, instead of the French one. `title`: the words of the link, which the page chose for its reader
 * (the author, 2026-12-28), instead of the title of the article.
 */
export function ArticleTile({
  article,
  photo,
  href,
  title,
}: {
  article: ArticleItem;
  photo?: PhotoItem | undefined;
  href?: string;
  title?: string;
}) {
  const card = articleCard(article, { photo, ...(href && { href }) });
  return (
    <Tile kind="article">
      <Box sx={inlineCardSx}>
        <ContentCard item={{ ...card, title: title ?? card.title }} heading="h3" />
      </Box>
    </Tile>
  );
}

export async function RoadtripTile({ roadtrip }: { roadtrip: RoadtripItem }) {
  // DEC-303: the road trip of the language of the page.
  const language = contentLanguageOf(await requestLanguage());
  return (
    <Tile kind="roadtrip">
      <Box sx={inlineCardSx}>
        <ContentCard item={roadtripCard(roadtrip, language)} heading="h3" />
      </Box>
    </Tile>
  );
}

/** DEC-266, DEC-334: the tile of a kit or of a product, a card with a thin line: one link to its shop. */
async function ShopTile({ item, kind, shop }: { item: CardItem; kind: string; shop: string }) {
  const messages = await requestMessages();
  const { image } = item;
  return (
    <Tile kind={kind}>
      <Card variant="outlined" sx={shopCardSx}>
        <Link href={item.href} underline="none" {...item.link} sx={shopTileSx}>
          {image && (
            <LoadingImage
              src={image.src}
              alt={image.alt}
              {...(image.width && image.height ? { width: image.width, height: image.height } : {})}
              sizes="(min-width: 700px) 660px, 100vw"
            />
          )}
          <Stack sx={{ alignItems: 'flex-start', p: { xs: 2.25, sm: 3 } }}>
            <Typography variant="h3" sx={{ '&&': { m: 0, fontSize: 20, lineHeight: 1.3 } }}>
              {item.title}
            </Typography>
            {item.description && (
              <Typography sx={{ mt: 1, fontSize: 15, lineHeight: 1.5, color: 'text.secondary' }}>
                {item.description}
              </Typography>
            )}
            {/* The whole tile is the link: its button never ripples alone (decision of the author of 2026-12-15). */}
            <Button component="span" variant="contained" size="small" disableRipple sx={buttonSx}>
              {messages.product.see(shop)}
            </Button>
            {item.note && (
              <Typography variant="caption" sx={{ mt: 1.5, color: 'text.secondary' }}>
                {item.note}
              </Typography>
            )}
          </Stack>
        </Link>
        {item.status && <Box sx={statusSx}>{item.status}</Box>}
      </Card>
    </Tile>
  );
}

const inlineCardSx = {
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  borderRadius: '18px',
  overflow: 'hidden',
} as const;

const shopCardSx = {
  mb: 3,
  bgcolor: 'background.paper',
  borderColor: 'divider',
  borderRadius: '18px',
  overflow: 'hidden',
  transition: 'border-color 180ms ease',
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover': { borderColor: 'text.secondary' },
  },
} as const;

const shopTileSx = {
  display: 'block',
  color: 'inherit',
  '& img': {
    display: 'block',
    width: '100%',
    aspectRatio: '16 / 9',
    objectFit: 'cover',
    borderBottom: 1,
    borderColor: 'divider',
  },
  '& p': { m: 0 },
} as const;

/** DEC-454: under the link of the tile, since it holds a link of its own. */
const statusSx = { px: { xs: 2.25, sm: 3 }, pb: { xs: 2.25, sm: 3 } } as const;

/** A smaller button than the ones of the page, inside the card. */
const buttonSx = { mt: 2, minHeight: 34, px: 2, fontSize: 14 } as const;

/** AFF-01: the mention of a partner link, for an affiliate shop only. */
async function PartnerMention() {
  const messages = await requestMessages();
  return messages.product.partner;
}

/**
 * DEC-248: a product: its short name (`label`), else its name; its use (`phrase`, DEC-293), else its full name; its own
 * photo, or none. Shared by the tiles and by the items of a showroom.
 */
export function productCard({
  product,
  shops,
  place,
}: {
  product: SelectionProductItem;
  shops: Shop[];
  place: string;
}): CardItem {
  const isAffiliate = shopOf(product.url, shops)?.affiliate ?? false;
  const image: CardImage | undefined = product.photo
    ? { src: photoPath(product.photo.path), alt: product.photo.alt, width: 1280, height: 720 }
    : undefined;
  return {
    key: product.code,
    href: product.url,
    title: product.label ?? product.name,
    description: product.phrase || (product.label ? product.name : undefined),
    image,
    link: partnerAttributes({
      shop: product.shop,
      affiliate: isAffiliate,
      code: product.code,
      place,
    }),
    note: isAffiliate && <PartnerMention />,
  };
}

export async function ProductTile({
  product,
  shops,
  place = 'in-text',
  replacement = null,
}: {
  product: ProductLinkItem;
  shops: Shop[];
  /** SHOW-12: `product-sheet`, the tile at the head of the page of a product. */
  place?: 'in-text' | 'wall' | 'chat' | 'product-sheet';
  /** DEC-454: what the author takes now in its place, on the page of the product alone. */
  replacement?: string | null;
}) {
  const language = contentLanguageOf(await requestLanguage());
  const status = (product.isCurrent || replacement) && (
    <UsageLine
      isCurrent={product.isCurrent}
      replacement={replacement}
      outingsHref={sectionPath(language, 'roadtrips')}
    />
  );
  return (
    <ShopTile
      item={{ ...productCard({ product, shops, place }), status }}
      kind="product"
      shop={product.shop}
    />
  );
}

/**
 * A kit: its photo (DEC-249), else the illustration of its guide, its name, its sentence. Shared by the tiles and by the
 * first item of a showroom. Null for a list without an address at its shop.
 */
export function kitCard({
  kit,
  shops,
  place,
}: {
  kit: SelectionItem;
  shops: Shop[];
  place: 'in-text-selection' | 'chat-selection' | 'selection-row';
}): CardItem | null {
  if (!kit.url) return null;
  const isAffiliate = shopOf(kit.url, shops)?.affiliate ?? false;
  return {
    key: kit.code,
    href: kit.url,
    title: kit.name,
    description: kit.summary,
    image: kitImage(kit),
    link: partnerAttributes({
      shop: kit.shop,
      affiliate: isAffiliate,
      code: null,
      place,
      selection: kit.code,
      list: true,
    }),
    note: isAffiliate && <PartnerMention />,
  };
}

export function KitTile({
  kit,
  shops,
  place = 'in-text-selection',
}: {
  kit: SelectionItem;
  shops: Shop[];
  place?: 'in-text-selection' | 'chat-selection' | 'selection-row';
}) {
  const item = kitCard({ kit, shops, place });
  return item && <ShopTile item={item} kind="kit" shop={kit.shop} />;
}
