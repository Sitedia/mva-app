/**
 * PHOTO-04, DEC-439: a photo of the author in the text of a chapter, by a link `photo:<name>` alone on its line: the
 * photo, a link that opens it in large as the one of the header does, then the words of the link as its caption, where
 * and when it was taken, and the way to its outing. The same caption stands under the photo of the header (PHOTO-03).
 */
import Box from '@mui/material/Box';
import type { PhotoItem } from '@mva/shared';
import NextLink from 'next/link';
import { photoImage } from '@/components/cards/card-items';
import { PhotoSlideshow } from '@/components/travels/photo-slideshow';
import { photoSlide } from '@/components/travels/slides';
import { contentLanguageOf } from '@/languages/languages';
import { requestLanguage, requestMessages } from '@/messages/request';
import { roadtripPath } from '@/navigation/paths';
import { ZoomBadge } from '@/components/layout/zoom-badge';
import { LoadingImage } from './loading-image';

export async function TextPhoto({ photo, caption }: { photo: PhotoItem; caption: string }) {
  const messages = await requestMessages();
  const slide = photoSlide(photo, contentLanguageOf(await requestLanguage()));
  const image = photoImage(photo);
  return (
    <Box component="figure" data-mva-tile="photo" sx={figureSx}>
      <PhotoSlideshow photos={[slide]}>
        <NextLink
          prefetch={false}
          href={slide.src}
          data-photo={slide.name}
          aria-label={messages.article.enlarge}
          style={{ position: 'relative', display: 'block', cursor: 'zoom-in' }}
        >
          <LoadingImage
            src={image.src}
            alt={image.alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 660px) 620px, 100vw"
            {...(photo.caution && { style: { aspectRatio: 'auto' } })}
          />
          <ZoomBadge />
        </NextLink>
      </PhotoSlideshow>
      <Box component="figcaption" sx={captionSx}>
        <PhotoCaption photo={photo} caption={caption} />
      </Box>
    </Box>
  );
}

/** What the photo shows, then its place, its month, and the link to its outing, on a second line. */
export async function PhotoCaption({
  photo,
  caption,
}: {
  photo: PhotoItem;
  caption?: string | null;
}) {
  const messages = await requestMessages();
  const language = contentLanguageOf(await requestLanguage());
  const facts = [photo.place, photo.period].filter(Boolean).join(', ');
  return (
    <>
      {caption && <Box component="span">{caption}</Box>}
      <Box component="span" sx={{ display: 'block', fontSize: 13 }}>
        {facts}
        {photo.roadtrip && (
          <>
            {facts && ' · '}
            <NextLink
              prefetch={false}
              href={roadtripPath(photo.roadtrip, language)}
              style={{ color: 'inherit', textDecoration: 'underline' }}
            >
              {messages.article.seeOuting}
            </NextLink>
          </>
        )}
      </Box>
    </>
  );
}

const captionSx = { mt: 1, typography: 'body2', color: 'text.secondary' } as const;

const figureSx = {
  m: 0,
  '& img': {
    display: 'block',
    width: '100%',
    height: 'auto',
    aspectRatio: '4 / 3',
    objectFit: 'cover',
    borderRadius: 1,
  },
} as const;
