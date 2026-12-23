/**
 * The photos of the author in a mosaic: an aligned grid of square tiles, each a link to the page of its photo
 * (PHOTO-01, DEC-294), so that it works without JavaScript and Google follows it; inside a slideshow, a click opens the
 * photo in large instead (GAL-05), which the icon at its corner tells (GAL-09). The photos load lazily, at the size of their place (`next/image`), on the shimmer of their skeleton.
 */
import Box from '@mui/material/Box';
import Link from 'next/link';
import type { ContentLanguage, PhotoItem } from '@mva/shared';
import { LoadingImage, THUMBNAIL_QUALITY } from '@/components/articles/loading-image';
import { ZoomBadge } from '@/components/layout/zoom-badge';
import { photoPagePath, photoPath } from '@/navigation/paths';

// IMG-07: three tiles in the column of 620 px, two on a phone.
const SIZES = '(min-width: 660px) 200px, 50vw';

export function PhotoMosaic({
  photos,
  language = 'fr',
}: {
  photos: PhotoItem[];
  language?: ContentLanguage;
}) {
  return (
    <Box
      component="ul"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: 1.25,
        m: 0,
        p: 0,
        listStyle: 'none',
        '& a': { position: 'relative', display: 'block', borderRadius: 1, overflow: 'hidden' },
        '& img': {
          display: 'block',
          width: '100%',
          height: 'auto',
          aspectRatio: '1',
          objectFit: 'cover',
        },
      }}
    >
      {photos.map(photo => (
        <li key={photo.name}>
          <Link prefetch={false} href={photoPagePath(photo.name, language)} data-photo={photo.name}>
            <LoadingImage
              src={photoPath(photo.path)}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes={SIZES}
              quality={THUMBNAIL_QUALITY}
            />
            <ZoomBadge small />
          </Link>
        </li>
      ))}
    </Box>
  );
}
