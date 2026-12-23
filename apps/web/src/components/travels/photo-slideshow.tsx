'use client';
/**
 * The full-screen slideshow of photos (GAL-05): a click on a photo inside it (the mosaics of a road trip, the image at
 * the head of an article and its row of photos, DEC-250) opens a full-screen dialog of MUI, which keeps the focus inside
 * it, with the photo in large, its caption or its alternative text, « 3 / 9 », and the previous and next photos
 * (buttons, arrow keys, a swipe of the finger); Escape and the cross close it. The photos stay links (`data-photo`):
 * without JavaScript, or with a modifier key, the click opens their target, the page of a photo of a road trip
 * (PHOTO-01, DEC-294), which the caption links too. GAL-07: the browser goes full screen with it, where it can.
 */
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { LoadingImage } from '@/components/articles/loading-image';
import {
  enterFullScreen,
  leaveFullScreen,
  useClosedWithFullScreen,
} from '@/components/layout/full-screen';
import { SCREEN_WIDTH } from '@/components/layout/screen-width';
import { useMessages } from '@/messages/messages-provider';
import { usePhotoZoom } from './photo-zoom';
import type { Slide } from './slides';

// A swipe shorter than this is a tap, not a change of photo.
const SWIPE_PIXELS = 50;

// The buttons over the photo, readable on any photo.
const BUTTON_SX = {
  color: '#fff',
  bgcolor: 'rgb(0 0 0 / 40%)',
  '&:hover': { bgcolor: 'rgb(0 0 0 / 70%)' },
};

type Properties = { photos: Slide[]; children: ReactNode };

export function PhotoSlideshow({ photos, children }: Properties) {
  const texts = useMessages().slideshow;
  const touchStart = useRef<number | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const photo = index === null ? undefined : photos[index];
  const zoom = usePhotoZoom();
  const closeWindow = useCallback(() => setIndex(null), []);
  useClosedWithFullScreen(index !== null, closeWindow);

  function close(): void {
    void leaveFullScreen();
    zoom.reset();
    setIndex(null);
  }

  // Captured before the link handles it: a plain click opens the slideshow instead of the page of the photo.
  function open(event: MouseEvent<HTMLDivElement>): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-photo]');
    const found = photos.findIndex(item => item.name === link?.dataset['photo']);
    if (found === -1) return;
    event.preventDefault();
    void enterFullScreen();
    setIndex(found);
  }

  function move(step: number): void {
    zoom.reset();
    setIndex(current =>
      current === null ? null : (current + step + photos.length) % photos.length,
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    const step = steps[event.key];
    if (step) move(step);
  }

  function onTouchEnd(x: number): void {
    const start = touchStart.current;
    touchStart.current = null;
    if (start === null || Math.abs(x - start) < SWIPE_PIXELS) return;
    move(x < start ? 1 : -1);
  }

  return (
    <div onClickCapture={open}>
      {children}
      <Dialog
        open={photo !== undefined}
        onClose={close}
        fullScreen
        // DS-08: over the scroll bar of the page, its own at the same place; it closes at once, as the other windows.
        data-slideshow
        sx={{ right: 'auto', width: SCREEN_WIDTH }}
        transitionDuration={{ enter: 260, exit: 0 }}
        aria-label={texts.label}
        onKeyDown={onKeyDown}
        // GAL-08: two fingers zoom, and a photo closer moves under the finger: neither changes the slide.
        onTouchStart={event => {
          touchStart.current =
            event.touches.length === 1 && !zoom.isZoomed
              ? (event.touches[0]?.clientX ?? null)
              : null;
        }}
        onTouchEnd={event => onTouchEnd(event.changedTouches[0]?.clientX ?? 0)}
        slotProps={{
          paper: {
            sx: { bgcolor: '#000', color: '#fff', overflowY: 'scroll', colorScheme: 'dark' },
          },
        }}
      >
        {photo && index !== null && (
          <Stack sx={{ height: '100%' }}>
            <Stack
              direction="row"
              // GAL-08: above the photo brought closer, which would take the touches of the cross.
              sx={{
                position: 'relative',
                zIndex: 1,
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 1,
                pl: 2,
              }}
            >
              <span aria-live="polite">{texts.counter(index + 1, photos.length)}</span>
              <IconButton aria-label={texts.close} onClick={close} sx={BUTTON_SX}>
                <CloseIcon />
              </IconButton>
            </Stack>
            <Stack
              component="figure"
              spacing={1.25}
              sx={{
                flex: 1,
                minHeight: 0,
                alignItems: 'center',
                m: 0,
                px: 1.5,
                pb: 2,
                // GAL-05: the photo fills the height of the slide, at its ratio, so that its skeleton has its size.
                '& img': {
                  flex: 1,
                  minHeight: 0,
                  width: 'auto',
                  maxWidth: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  borderRadius: 0,
                },
              }}
            >
              <LoadingImage
                key={photo.name}
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="100vw"
                style={zoom.style}
                draggable={false}
                {...zoom.handlers}
              />
              <Typography
                component="figcaption"
                variant="body2"
                sx={{ maxWidth: 720, textAlign: 'center' }}
              >
                {photo.caption ?? photo.alt}
                {photo.page && (
                  <>
                    {' '}
                    <Link href={photo.page} sx={{ color: 'inherit', whiteSpace: 'nowrap' }}>
                      {texts.page}
                    </Link>
                  </>
                )}
              </Typography>
            </Stack>
            {photos.length > 1 && (
              <>
                <IconButton
                  aria-label={texts.previous}
                  onClick={() => move(-1)}
                  sx={{
                    ...BUTTON_SX,
                    position: 'absolute',
                    top: '50%',
                    left: 8,
                    translate: '0 -50%',
                  }}
                >
                  <ChevronLeft fontSize="large" />
                </IconButton>
                <IconButton
                  aria-label={texts.next}
                  onClick={() => move(1)}
                  sx={{
                    ...BUTTON_SX,
                    position: 'absolute',
                    top: '50%',
                    right: 8,
                    translate: '0 -50%',
                  }}
                >
                  <ChevronRight fontSize="large" />
                </IconButton>
              </>
            )}
          </Stack>
        )}
      </Dialog>
    </div>
  );
}
