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

const PHOTO_SIZE = 56;

export function SectionList({ items }: { items: CardItem[] }) {
  return (
    <List disablePadding>
      {items.map((item, index) => (
        <ListItem key={item.key} disablePadding divider={index < items.length - 1}>
          <ListItemButton href={item.href} sx={{ px: 1, py: 1.25, gap: 2 }}>
            {item.image && (
              <ListItemAvatar sx={photoSx}>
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
              slotProps={{ primary: { component: 'h3', sx: { fontWeight: 500 } } }}
              sx={{ my: 0 }}
            />
            <Icon name="next" size={17} />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
}

const photoSx = {
  flex: 'none',
  minWidth: 0,
  width: PHOTO_SIZE,
  height: PHOTO_SIZE,
  borderRadius: '8px',
  overflow: 'hidden',
  bgcolor: 'background.fill',
  '& img': { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
} as const;
