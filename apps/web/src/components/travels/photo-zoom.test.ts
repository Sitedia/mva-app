/** GAL-08: the photo of the slideshow comes closer under the fingers, within its limits. */
import { describe, expect, it } from 'vitest';
import { boundedZoom, WHOLE_PHOTO, zoomBetween } from './photo-zoom';

describe('boundedZoom (GAL-08)', () => {
  it('never goes farther than the whole photo, which then lies at its place', () => {
    expect(boundedZoom({ scale: 0.5, x: 40, y: 10 }, 400, 300)).toEqual(WHOLE_PHOTO);
  });

  it('comes eight times closer at most', () => {
    expect(boundedZoom({ scale: 12, x: 0, y: 0 }, 400, 300).scale).toBe(8);
  });

  it('never moves an edge of the photo inside its frame', () => {
    expect(boundedZoom({ scale: 2, x: 500, y: -500 }, 400, 300)).toEqual({
      scale: 2,
      x: 200,
      y: -150,
    });
  });
});

describe('zoomBetween (GAL-08)', () => {
  it('keeps the point of a double tap where it is', () => {
    const zoom = zoomBetween(WHOLE_PHOTO, 2.5, { x: 100, y: -40 }, { x: 100, y: -40 });
    // The point of the photo at (100, -40) is drawn at 2.5 × (100, -40) + the move: still under the finger.
    expect(2.5 * 100 + zoom.x).toBeCloseTo(100);
    expect(2.5 * -40 + zoom.y).toBeCloseTo(-40);
  });

  it('follows the fingers that move apart and slide', () => {
    const zoom = zoomBetween({ scale: 2, x: 10, y: 0 }, 3, { x: 50, y: 0 }, { x: 80, y: 20 });
    // The point under the fingers: (50 - 10) / 2 = 20 on the photo, now drawn at 3 × 20 + x.
    expect(3 * 20 + zoom.x).toBeCloseTo(80);
    expect(zoom.y).toBeCloseTo(20);
  });
});
