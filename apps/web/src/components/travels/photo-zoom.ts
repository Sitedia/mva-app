'use client';
/**
 * GAL-08: the zoom of a photo of the slideshow. Over the whole screen (GAL-07), a browser no longer zooms the page:
 * the slideshow zooms the photo itself. Two fingers bring it up to eight times closer, one finger or the mouse moves
 * it when it is closer, and a double tap or a double click comes closer on that point, or back to the whole photo.
 */
import { useCallback, useRef, useState, type CSSProperties, type PointerEvent } from 'react';

/** How close: 1 for the whole photo; `x` and `y`, its move from the centre, in pixels of the screen. */
export type PhotoZoom = { scale: number; x: number; y: number };

export type Point = { x: number; y: number };

export const WHOLE_PHOTO: PhotoZoom = { scale: 1, x: 0, y: 0 };

const MAX_SCALE = 8;

/** A double tap brings the photo this much closer. */
const TAP_SCALE = 2.5;

/** Two taps closer in time and place than these are a double tap. */
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_PIXELS = 30;

/** A press that moves less than this is a tap. */
const TAP_PIXELS = 10;

/** The zoom within its limits: never farther than the whole photo, and no edge of the photo inside the frame. */
export function boundedZoom(zoom: PhotoZoom, width: number, height: number): PhotoZoom {
  const scale = Math.min(MAX_SCALE, Math.max(1, zoom.scale));
  if (scale === 1) return WHOLE_PHOTO;
  const limitX = ((scale - 1) * width) / 2;
  const limitY = ((scale - 1) * height) / 2;
  return {
    scale,
    x: Math.min(limitX, Math.max(-limitX, zoom.x)),
    y: Math.min(limitY, Math.max(-limitY, zoom.y)),
  };
}

/**
 * The zoom brought to `scale`, the point of the photo under `from` now under `to` (both from the centre of the photo
 * without its zoom): what lies under the fingers stays under them.
 */
export function zoomBetween(zoom: PhotoZoom, scale: number, from: Point, to: Point): PhotoZoom {
  const ratio = scale / zoom.scale;
  return { scale, x: to.x - (from.x - zoom.x) * ratio, y: to.y - (from.y - zoom.y) * ratio };
}

/** The pointer handlers and the style of the photo, and whether it is closer (a swipe then moves it, not the slide). */
export function usePhotoZoom() {
  const [zoom, setZoom] = useState(WHOLE_PHOTO);
  const current = useRef(WHOLE_PHOTO);
  const pointers = useRef(new Map<number, Point>());
  const pressedAt = useRef<Point | null>(null);
  const lastTap = useRef<{ time: number; x: number; y: number } | null>(null);

  const apply = useCallback((next: PhotoZoom, element: HTMLElement) => {
    current.current = boundedZoom(next, element.offsetWidth, element.offsetHeight);
    setZoom(current.current);
  }, []);

  const reset = useCallback(() => {
    current.current = WHOLE_PHOTO;
    pointers.current.clear();
    lastTap.current = null;
    setZoom(WHOLE_PHOTO);
  }, []);

  /** A point of the screen, from the centre of the photo as it lies without its zoom (its box follows the move). */
  function fromCentre(element: HTMLElement, point: Point): Point {
    const box = element.getBoundingClientRect();
    return {
      x: point.x - (box.left + box.width / 2 - current.current.x),
      y: point.y - (box.top + box.height / 2 - current.current.y),
    };
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    pressedAt.current = pointers.current.size === 1 ? { x: event.clientX, y: event.clientY } : null;
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const before = pointers.current.get(event.pointerId);
    if (!before) return;
    const element = event.currentTarget;
    const after = { x: event.clientX, y: event.clientY };
    if (pointers.current.size >= 2) {
      const [first, second] = [...pointers.current.values()];
      if (!first || !second) return;
      const other = first === before ? second : first;
      const from = fromCentre(element, {
        x: (before.x + other.x) / 2,
        y: (before.y + other.y) / 2,
      });
      const to = fromCentre(element, { x: (after.x + other.x) / 2, y: (after.y + other.y) / 2 });
      const spread =
        Math.hypot(after.x - other.x, after.y - other.y) /
        Math.max(1, Math.hypot(before.x - other.x, before.y - other.y));
      apply(zoomBetween(current.current, current.current.scale * spread, from, to), element);
    } else if (current.current.scale > 1) {
      apply(
        {
          ...current.current,
          x: current.current.x + after.x - before.x,
          y: current.current.y + after.y - before.y,
        },
        element,
      );
    }
    pointers.current.set(event.pointerId, after);
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    pointers.current.delete(event.pointerId);
    const pressed = pressedAt.current;
    pressedAt.current = null;
    if (!pressed || Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > TAP_PIXELS) {
      return;
    }
    const tap = { time: event.timeStamp, x: event.clientX, y: event.clientY };
    const previous = lastTap.current;
    const isDouble =
      previous &&
      tap.time - previous.time < DOUBLE_TAP_MS &&
      Math.hypot(tap.x - previous.x, tap.y - previous.y) < DOUBLE_TAP_PIXELS;
    lastTap.current = isDouble ? null : tap;
    if (!isDouble) return;
    const element = event.currentTarget;
    if (current.current.scale > 1) {
      apply(WHOLE_PHOTO, element);
      return;
    }
    const point = fromCentre(element, tap);
    apply(zoomBetween(WHOLE_PHOTO, TAP_SCALE, point, point), element);
  }

  function onPointerCancel(event: PointerEvent<HTMLElement>) {
    pointers.current.delete(event.pointerId);
    pressedAt.current = null;
  }

  const style: CSSProperties = {
    // `none`: the fingers zoom and move the photo; a swipe still reaches the slideshow, which ignores it when closer.
    touchAction: 'none',
    transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`,
    cursor: zoom.scale > 1 ? 'grab' : 'zoom-in',
  };

  return {
    isZoomed: zoom.scale > 1,
    reset,
    style,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  };
}
