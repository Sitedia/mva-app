'use client';
/**
 * PANO-01, DEC-345: a photo at 360 degrees in the text of an article, that the reader turns with a finger, the mouse, or
 * the arrow keys, and brings closer with two fingers. A skeleton holds its place while it loads. An icon at its centre tells that it turns, and leaves at the
 * first touch. Without WebGL or JavaScript, the flat photo shows instead.
 *
 * PANO-04: a button at its bottom right corner opens it over the whole screen, as the slideshow of the other photos,
 * where it keeps turning from where the reader looked; on a screen held upright, the view is upright too (PANO-05).
 * The browser goes full screen with it, without its bar nor the one of the phone (PANO-06), where it can: Safari on
 * an iPhone keeps the window over the page. Leaving the full screen (Escape, the gesture back) closes the window.
 */
import CloseIcon from '@mui/icons-material/Close';
import ThreeSixtyIcon from '@mui/icons-material/ThreeSixty';
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import { photoPath } from '@/navigation/paths';
import { variantPath } from '@/images/variant-loader';
import { SCREEN_WIDTH } from '@/components/layout/screen-width';
import { useMessages } from '@/messages/messages-provider';
import {
  enterFullScreen,
  leaveFullScreen,
  useClosedWithFullScreen,
} from '@/components/layout/full-screen';
import { LoadingImage } from './loading-image';
import {
  createPanoramaView,
  FULL_SCREEN_ZOOM,
  MIN_ZOOM,
  movedLook,
  wheelSpread,
  type PanoramaLook,
  type PanoramaMove,
} from './panorama-view';

/** The first view: the front of the car, slightly down, on the bed. */
const FIRST_LOOK: PanoramaLook = { yaw: 0, pitch: -0.15, zoom: 1 };

/** The drag, in pixels, that one press of an arrow key stands for. */
const KEY_DRAGS: Record<string, [number, number]> = {
  ArrowLeft: [40, 0],
  ArrowRight: [-40, 0],
  ArrowUp: [0, 40],
  ArrowDown: [0, -40],
};

type Point = { x: number; y: number };

type ViewState = 'loading' | 'turning' | 'flat';

/** The centre of the fingers on the photo, and the distance between the first two (1 for one finger). */
function gestureOf(pointers: Map<number, Point>): Point & { size: number } {
  const [first = { x: 0, y: 0 }, second = first] = pointers.values();
  return {
    x: (first.x + second.x) / 2,
    y: (first.y + second.y) / 2,
    size: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
  };
}

export function Panorama({ name, title }: { name: string; title: string }) {
  const texts = useMessages().panorama;
  const source = photoPath(`photos/panoramas/${name}.webp`);
  // Where the reader looks, shared by the photo in the text and the one over the whole screen.
  const look = useRef(FIRST_LOOK);
  const [state, setState] = useState<ViewState>('loading');
  const [isOpen, setOpen] = useState(false);
  const closeWindow = useCallback(() => setOpen(false), []);

  useClosedWithFullScreen(isOpen, closeWindow);

  // Asked in the click itself, before any wait: a browser grants the full screen only to a gesture of the reader.
  function open() {
    void enterFullScreen();
    // Over the whole screen, the view starts wider, and the reader may still step back.
    look.current = { ...look.current, zoom: FULL_SCREEN_ZOOM };
    setOpen(true);
  }

  function close() {
    void leaveFullScreen();
    look.current = { ...look.current, zoom: Math.max(1, look.current.zoom) };
    setOpen(false);
  }

  return (
    <Box sx={frameSx} data-mva-section="panorama">
      <TurningPhoto
        source={source}
        title={title}
        look={look}
        sizes="(min-width: 660px) 620px, 100vw"
        hint
        onState={setState}
        isPaused={isOpen}
      />
      {state === 'turning' && (
        <IconButton
          aria-label={texts.open}
          aria-haspopup="dialog"
          onClick={open}
          size="small"
          sx={{ ...BUTTON_SX, position: 'absolute', right: 8, bottom: 8 }}
        >
          <ZoomOutMapIcon />
        </IconButton>
      )}
      <Dialog
        open={isOpen}
        onClose={close}
        fullScreen
        // DS-08: over the scroll bar of the page, its own at the same place, as the slideshow of the photos.
        data-slideshow
        sx={{ right: 'auto', width: SCREEN_WIDTH }}
        transitionDuration={{ enter: 260, exit: 0 }}
        aria-label={title}
        // DS-08: its own scroll bar, at the place of the one of the page, keeps the cross off it, as in the slideshow.
        slotProps={{
          paper: { sx: { bgcolor: '#000', overflowY: 'scroll', colorScheme: 'dark' } },
        }}
      >
        {isOpen && (
          <Box sx={{ position: 'relative', flex: 1 }}>
            <TurningPhoto
              source={source}
              title={title}
              look={look}
              sizes="100vw"
              autoFocus
              minZoom={MIN_ZOOM}
              wheelZooms
            />
            <IconButton
              aria-label={texts.close}
              onClick={close}
              sx={{ ...BUTTON_SX, position: 'absolute', top: 8, right: 8 }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        )}
      </Dialog>
    </Box>
  );
}

type TurningPhotoProperties = {
  source: string;
  title: string;
  look: RefObject<PanoramaLook>;
  sizes: string;
  /** The icon at the centre, until the first touch. */
  hint?: boolean;
  autoFocus?: boolean;
  onState?: (state: ViewState) => void;
  /** Over the whole screen, the same photo turns: this one waits, and takes the look back when it closes. */
  isPaused?: boolean;
  /** How far the reader may step back: 1 in the text, less over the whole screen. */
  minZoom?: number;
  /** The wheel alone zooms (over the whole screen); in the text, only with Ctrl (PANO-07). */
  wheelZooms?: boolean;
};

/** The photo that turns, over the whole of its parent: the canvas, its skeleton, its flat photo, and its hint. */
function TurningPhoto({
  source,
  title,
  look,
  sizes,
  hint = false,
  autoFocus = false,
  onState,
  isPaused = false,
  minZoom = 1,
  wheelZooms = false,
}: TurningPhotoProperties) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((look: PanoramaLook) => void) | null>(null);
  const pointers = useRef(new Map<number, Point>());
  // `flat`: the view can't be drawn, or its photo didn't load.
  const [state, setState] = useState<ViewState>('loading');
  const [isTouched, setTouched] = useState(!hint);

  useEffect(() => onState?.(state), [state, onState]);

  // Back from the whole screen, the photo shows where the reader looked there.
  useEffect(() => {
    if (!isPaused) draw.current?.(look.current);
  }, [isPaused, look]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const redraw = () => draw.current?.(look.current);
    const resizing = new ResizeObserver(redraw);
    // The large photo loads only when the reader is a screen away from it.
    const nearing = new IntersectionObserver(
      entries => {
        if (entries.every(entry => !entry.isIntersecting)) return;
        nearing.disconnect();
        const photo = new Image();
        photo.addEventListener('load', () => {
          draw.current = createPanoramaView(element, photo);
          redraw();
          setState(draw.current ? 'turning' : 'flat');
          if (autoFocus && draw.current) element.focus();
        });
        photo.addEventListener('error', () => setState('flat'));
        photo.src = source;
      },
      { rootMargin: '100%' },
    );
    nearing.observe(element);
    resizing.observe(element);
    // A phone may take the graphics memory back: the flat photo takes its place.
    const lose = () => setState('flat');
    element.addEventListener('webglcontextlost', lose);
    return () => {
      nearing.disconnect();
      resizing.disconnect();
      element.removeEventListener('webglcontextlost', lose);
    };
  }, [source, look, autoFocus]);

  // PANO-07: the wheel of the mouse brings the photo closer or farther. In the text, the wheel keeps scrolling the page,
  // and Ctrl with the wheel zooms; over the whole screen, the wheel alone zooms. Listened to by hand: React's listener
  // is passive, and could not keep the page from scrolling nor the browser from zooming.
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const zoomWith = (event: WheelEvent) => {
      if (!draw.current || (!wheelZooms && !event.ctrlKey)) return;
      event.preventDefault();
      look.current = movedLook(
        look.current,
        { x: 0, y: 0, spread: wheelSpread(event.deltaY, event.deltaMode) },
        Math.max(element.clientWidth, element.clientHeight),
        minZoom,
      );
      draw.current(look.current);
      setTouched(true);
    };
    element.addEventListener('wheel', zoomWith, { passive: false });
    return () => element.removeEventListener('wheel', zoomWith);
  }, [look, minZoom, wheelZooms]);

  function move(step: PanoramaMove) {
    const element = canvas.current;
    if (!element) return;
    look.current = movedLook(
      look.current,
      step,
      Math.max(element.clientWidth, element.clientHeight),
      minZoom,
    );
    draw.current?.(look.current);
    setTouched(true);
  }

  function startGesture(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setTouched(true);
  }

  function followGesture(event: PointerEvent<HTMLCanvasElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    const before = gestureOf(pointers.current);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = gestureOf(pointers.current);
    move({ x: after.x - before.x, y: after.y - before.y, spread: after.size / before.size });
  }

  function endGesture(event: PointerEvent<HTMLCanvasElement>) {
    pointers.current.delete(event.pointerId);
  }

  function press(event: KeyboardEvent<HTMLCanvasElement>) {
    const drag = KEY_DRAGS[event.key];
    if (!drag) return;
    event.preventDefault();
    move({ x: drag[0], y: drag[1], spread: 1 });
  }

  return (
    <>
      {state === 'loading' && <Box className="image-loading" sx={fillSx} />}
      {state === 'flat' && <LoadingImage src={source} alt={title} fill sizes={sizes} />}
      <noscript>
        <Box component="img" src={variantPath(source, 1200)} alt={title} sx={fillSx} />
      </noscript>
      <Box
        component="canvas"
        ref={canvas}
        role="img"
        aria-label={title}
        tabIndex={state === 'turning' ? 0 : -1}
        onPointerDown={startGesture}
        onPointerMove={followGesture}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
        onKeyDown={press}
        sx={{ ...canvasSx, visibility: state === 'turning' ? 'visible' : 'hidden' }}
      />
      {state === 'turning' && hint && (
        <Box aria-hidden sx={{ ...hintSx, opacity: isTouched ? 0 : 1 }}>
          <ThreeSixtyIcon sx={{ fontSize: 40 }} />
        </Box>
      )}
    </>
  );
}

const frameSx = {
  position: 'relative',
  width: '100%',
  aspectRatio: { xs: '1 / 1', sm: '4 / 3' },
  borderRadius: 1,
  overflow: 'hidden',
  '& img': { objectFit: 'cover' },
} as const;

const fillSx = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;

/** The buttons over the photo, readable on any photo, as those of the slideshow. */
const BUTTON_SX = {
  color: '#fff',
  bgcolor: 'rgb(0 0 0 / 40%)',
  '&:hover': { bgcolor: 'rgb(0 0 0 / 70%)' },
} as const;

/** `none`: a finger on the photo turns it in every direction, and never scrolls the page. */
const canvasSx = {
  ...fillSx,
  touchAction: 'none',
  cursor: 'grab',
  '&:active': { cursor: 'grabbing' },
  '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: -3 },
} as const;

const hintSx = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  display: 'flex',
  p: 1.5,
  borderRadius: '50%',
  color: 'common.white',
  bgcolor: 'rgba(0, 0, 0, 0.5)',
  transform: 'translate(-50%, -50%)',
  transition: 'opacity 300ms',
  pointerEvents: 'none',
} as const;
