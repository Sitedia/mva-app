/**
 * The sections of the site on the home page (HOME-03, DEC-436): a compact list, each line one link with a small photo, a
 * name and a few words, and an arrow.
 */
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import { LoadingImage, THUMBNAIL_QUALITY } from '@/components/articles/loading-image';
import type { CardItem } from '@/components/cards/content-card';
import { Icon } from '@/components/layout/icon';

const PHOTO_SIZE = 68;
const HOVER = '@media (hover: hover) and (pointer: fine)';

export function SectionList({ items }: { items: CardItem[] }) {
  return (
    <List disablePadding sx={listSx}>
      {items.map((item, index) => (
        <ListItem key={item.key} disablePadding divider={index < items.length - 1}>
          <ListItemButton href={item.href} sx={rowButtonSx}>
            {item.image && (
              <ListItemAvatar className="section-photo" sx={photoSx}>
                {/* Decorative: the name of the section says where the link leads. */}
                <LoadingImage
                  src={item.image.src}
                  alt=""
                  width={PHOTO_SIZE}
                  height={PHOTO_SIZE}
                  quality={THUMBNAIL_QUALITY}
                />
              </ListItemAvatar>
            )}
            <ListItemText
              primary={item.title}
              secondary={item.description}
              slotProps={{
                primary: { component: 'h3', sx: { fontWeight: 500, fontSize: 16.5, mb: 0.25 } },
                secondary: { sx: { fontSize: 14.5, lineHeight: 1.5 } },
              }}
              sx={{ my: 0 }}
            />
            <span
              className="section-arrow"
              style={{ display: 'inline-flex', transition: 'transform 200ms ease' }}
            >
              <Icon name="next" size={18} />
            </span>
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
}

const listSx = {
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  borderRadius: '18px',
  overflow: 'hidden',
} as const;

const rowButtonSx = {
  px: { xs: 2, sm: 2.5 },
  py: { xs: 1.75, sm: 2 },
  gap: 2.25,
  transition: 'background-color 180ms ease',
  [HOVER]: {
    '&:hover': { bgcolor: 'background.fill' },
    '&:hover .section-photo img': { transform: 'scale(1.06)' },
    '&:hover .section-arrow': { transform: 'translateX(3px)' },
  },
} as const;

const photoSx = {
  flex: 'none',
  minWidth: 0,
  width: PHOTO_SIZE,
  height: PHOTO_SIZE,
  borderRadius: '12px',
  overflow: 'hidden',
  bgcolor: 'background.fill',
  outline: '1px solid color-mix(in srgb, var(--mui-palette-primary-main) 8%, transparent)',
  outlineOffset: '-1px',
  '& img': {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
  },
} as const;
