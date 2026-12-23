/** PANO-02: the photo follows the fingers, never turns over, and comes closer within its limits. */
import { describe, expect, it } from 'vitest';
import { movedLook, viewHalves, wheelSpread } from './panorama-view';

const FRONT = { yaw: 0, pitch: 0, zoom: 1 };

describe('movedLook (PANO-02)', () => {
  it('turns right when the finger goes left, and up when it goes down', () => {
    const look = movedLook(FRONT, { x: -100, y: 50, spread: 1 }, 400);
    expect(look.yaw).toBeCloseTo(0.5);
    expect(look.pitch).toBeCloseTo(0.25);
  });

  it('goes all the way around, but stops before straight up and straight down', () => {
    expect(movedLook(FRONT, { x: -4000, y: 0, spread: 1 }, 400).yaw).toBeCloseTo(20);
    expect(movedLook(FRONT, { x: 0, y: 4000, spread: 1 }, 400).pitch).toBeCloseTo(Math.PI / 3);
    expect(movedLook(FRONT, { x: 0, y: -4000, spread: 1 }, 400).pitch).toBeCloseTo(-Math.PI / 3);
  });

  it('comes closer when two fingers spread, between the whole view and three times closer', () => {
    expect(movedLook(FRONT, { x: 0, y: 0, spread: 2 }, 400).zoom).toBe(2);
    expect(movedLook(FRONT, { x: 0, y: 0, spread: 9 }, 400).zoom).toBe(3);
    expect(movedLook(FRONT, { x: 0, y: 0, spread: 0.5 }, 400).zoom).toBe(1);
    expect(movedLook(FRONT, { x: 0, y: 0, spread: 0.1 }, 400, 0.5).zoom).toBe(0.5);
  });

  it('turns slower when closer, so that the photo stays under the finger', () => {
    const look = movedLook({ ...FRONT, zoom: 2 }, { x: -100, y: 0, spread: 1 }, 400);
    expect(look.yaw).toBeCloseTo(0.25);
  });
});

describe('viewHalves (PANO-05)', () => {
  it('sees 90 degrees across a screen held across, and less from top to bottom', () => {
    const [across, upright] = viewHalves(800, 600, 1);
    expect(across).toBeCloseTo(1);
    expect(upright).toBeCloseTo(0.75);
  });

  it('sees 90 degrees from top to bottom on a screen held upright, never more', () => {
    const [across, upright] = viewHalves(390, 844, 1);
    expect(upright).toBeCloseTo(1);
    expect(across).toBeCloseTo(390 / 844);
  });

  it('narrows both sides when closer', () => {
    const [across, upright] = viewHalves(400, 400, 2);
    expect(across).toBeCloseTo(0.5);
    expect(upright).toBeCloseTo(0.5);
  });
});

describe('wheelSpread', () => {
  it('brings closer when the wheel turns up, and back by the same ratio when it turns down', () => {
    expect(wheelSpread(-100, 0)).toBeGreaterThan(1);
    expect(wheelSpread(100, 0)).toBeLessThan(1);
    expect(wheelSpread(-100, 0) * wheelSpread(100, 0)).toBeCloseTo(1);
  });

  it('counts a line of the wheel as 40 pixels', () => {
    expect(wheelSpread(3, 1)).toBeCloseTo(wheelSpread(120, 0));
  });
});
