/**
 * The one item of a list (LIST-01, LIST-07, DEC-334): a sheet, a car, a road trip, a showroom, a product, a lesson. One
 * link under a line: its title and its description on the left, its photo on the right, as high as its text; without
 * photo, an arrow.
 */
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import { LoadingImage, THUMBNAIL_QUALITY } from '@/components/articles/loading-image';
import { FactsLine } from '@/components/layout/facts-line';
import { Icon } from '@/components/layout/icon';

export type CardImage = {
  src: string | StaticImageData;
  alt: string;
  width?: number | undefined;
  height?: number | undefined;
};

export type CardItem = {
  key: string;
  href: string;
  title: string;
  description?: string | undefined;
  /**
   * DEC-334: facts side by side under the title, a dot between them (a road trip: its period, its nights; SEO-09: the
   * bed and the seats of a car, above its description).
   */
  facts?: string[] | undefined;
  image?: CardImage | undefined;
  /** DEC-454: a line of its own under the description: whether the author takes this product today. */
  status?: ReactNode;
  /** A small grey line under the description: a count, the mention of a partner link. */
  note?: ReactNode;
  /** The `data-mva-*` of the measure of the audience on the item of the list (ANA-04). */
  measure?: Record<string, string>;
  /** TILE-01: the attributes of a link to a shop (`partnerAttributes`), for a card that leaves the site. */
  link?: Record<string, string>;
};

export function ContentCard({ item, heading }: { item: CardItem; heading: 'h2' | 'h3' }) {
  return (
    <Link
      href={item.href}
      underline="none"
      {...item.link}
      sx={item.image ? photoItemSx : textItemSx}
    >
      <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component={heading}
          className="card-title"
          {...(item.image ? { variant: 'h3' } : { sx: { fontWeight: 500, lineHeight: 1.4 } })}
        >
          {item.title}
        </Typography>
        {item.facts && (
          <Typography component="div" variant="body2" sx={{ color: 'text.secondary' }}>
            <FactsLine parts={item.facts} />
          </Typography>
        )}
        {item.description && (
          <Typography
            variant="body2"
            sx={{ ...descriptionSx, WebkitLineClamp: item.image ? 3 : 2 }}
          >
            {item.description}
          </Typography>
        )}
        {item.status}
        {item.note && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {item.note}
          </Typography>
        )}
      </Stack>
      {item.image ? (
        <CardPhoto image={item.image} />
      ) : (
        <Box sx={{ display: 'flex', color: 'text.secondary' }}>
          <Icon name="next" size={17} />
        </Box>
      )}
    </Link>
  );
}

function CardPhoto({ image }: { image: CardImage }) {
  return (
    <Box className="card-photo" sx={photoSx}>
      <LoadingImage
        src={image.src}
        alt={image.alt}
        {...(image.width && image.height ? { width: image.width, height: image.height } : {})}
        // IMG-07: the width of its place.
        sizes="(min-width: 600px) 160px, 96px"
        quality={THUMBNAIL_QUALITY}
      />
    </Box>
  );
}

const HOVER = '@media (hover: hover) and (pointer: fine)';

const photoItemSx = {
  display: 'flex',
  gap: { xs: 2, sm: 3 },
  px: { xs: 2.25, sm: 3 },
  py: { xs: 2.25, sm: 2.75 },
  transition: 'background-color 180ms ease',
  [HOVER]: {
    '&:hover': { bgcolor: 'background.fill' },
    '&:hover .card-photo img': {
      transform: 'scale(1.04)',
    },
  },
} as const;

const textItemSx = {
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  px: { xs: 2.25, sm: 3 },
  py: 2,
  transition: 'background-color 180ms ease',
  [HOVER]: {
    '&:hover': { bgcolor: 'background.fill' },
  },
} as const;

const descriptionSx = {
  color: 'text.secondary',
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
} as const;

// As high as the text, whatever the photo: out of the flow, the photo never makes the item higher.
const photoSx = {
  position: 'relative',
  flex: 'none',
  width: { xs: 96, sm: 160 },
  minHeight: 104,
  borderRadius: '12px',
  overflow: 'hidden',
  bgcolor: 'background.fill',
  outline: '1px solid color-mix(in srgb, var(--mui-palette-primary-main) 8%, transparent)',
  outlineOffset: '-1px',
  '& img': {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
  },
} as const;
