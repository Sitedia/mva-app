/**
 * DEC-415: the car and the beds that every drawing shows, taken as they are from the board of the author
 * (2026-12-28): one typical cabin, in centimeters, x from the dashboard to the tailgate, y from the passenger to the
 * driver, z up from the floor. The drawings of a car differ only by the sizes written on them.
 */
export const DRAWN_LAYOUTS = [
  'deux-places-arriere',
  'une-place-arriere',
  'une-place-passager',
  'plancher-fourgonnette',
  'caisson',
] as const;
export type DrawnLayout = (typeof DRAWN_LAYOUTS)[number];

export const CABIN = { width: 140, length: 290, height: 122 };
export const MATTRESS = 9;
/** The height of the folded bench. */
export const BENCH_LEVEL = 36;
export const BOX_LEVEL = 53;

export type Box = readonly [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number];
type Kind = 'seat' | 'head' | 'fold' | 'boot' | 'case';
export type Part = { kind: Kind; box: Box };
export type Bed = readonly [x0: number, x1: number, y0: number, y1: number];
/** The seat bridge, seen from above. */
type Bridge = { from: number; to: number };

export type Scene = { parts: Part[]; beds: Bed[]; level: number; bridge: Bridge | null };

const part = (kind: Kind, ...box: Box): Part => ({ kind, box });

const DRIVER = [
  part('seat', 58, 104, 80, 130, 0, 30),
  part('seat', 96, 110, 82, 128, 30, 92),
  part('head', 98, 107, 94, 116, 94, 110),
];
const PASSENGER = [
  part('seat', 58, 104, 10, 60, 0, 30),
  part('seat', 96, 110, 12, 58, 30, 92),
  part('head', 98, 107, 24, 46, 94, 110),
];
/** The front seats moved forward, as for a bed that stops behind them. */
const FORWARD = [...DRIVER, ...PASSENGER].map(({ kind, box }) => {
  const [x0, x1, y0, y1, z0, z1] = box;
  return part(kind, x0 - 22, x1 - 22, y0, y1, z0, z1);
});
/** The rear seat that stays up, beside a bed for one. */
const REAR_SEAT = [
  part('seat', 150, 198, 91, 136, 0, BENCH_LEVEL),
  part('seat', 190, 204, 92, 135, BENCH_LEVEL, 96),
  part('head', 192, 201, 103, 124, 97, 112),
];
const BOOT = part('boot', 205, 290, 4, 136, 0, BENCH_LEVEL);
const WHOLE_BENCH = part('fold', 112, 205, 4, 136, 0, BENCH_LEVEL);
const LARGE_PART = part('fold', 112, 205, 4, 88, 0, BENCH_LEVEL);

const forTwo = (from: number): Bed[] => [
  [from, 288, 5, 69],
  [from, 288, 71, 135],
];

export const SCENES: Record<DrawnLayout, Scene> = {
  'deux-places-arriere': {
    parts: [...FORWARD, WHOLE_BENCH, BOOT],
    beds: forTwo(90),
    level: BENCH_LEVEL,
    bridge: { from: 5, to: 135 },
  },
  'une-place-arriere': {
    parts: [...FORWARD, LARGE_PART, BOOT, ...REAR_SEAT],
    beds: [[90, 288, 8, 82]],
    level: BENCH_LEVEL,
    bridge: { from: 8, to: 82 },
  },
  'une-place-passager': {
    parts: [
      ...DRIVER,
      part('fold', 34, 112, 8, 62, 0, BENCH_LEVEL),
      LARGE_PART,
      BOOT,
      ...REAR_SEAT,
    ],
    beds: [[18, 288, 8, 66]],
    level: BENCH_LEVEL,
    bridge: null,
  },
  'plancher-fourgonnette': {
    parts: [...DRIVER, ...PASSENGER, part('boot', 116, 290, 4, 136, 0, 16)],
    beds: forTwo(118),
    level: 16,
    bridge: null,
  },
  caisson: {
    parts: [...FORWARD, WHOLE_BENCH, part('case', 205, 290, 4, 136, 0, BOX_LEVEL)],
    beds: forTwo(96),
    level: BOX_LEVEL,
    bridge: null,
  },
};
