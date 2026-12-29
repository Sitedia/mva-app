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
/** `foot`: where a back that leans forward turns, on the x axis. */
export type Part = { kind: Kind; box: Box; foot?: number };
export type Bed = readonly [x0: number, x1: number, y0: number, y1: number];
/** A corner of a mattress seen from above. */
type Corner = [x: number, y: number];
/** The seat bridge, from `x` to the folded bench, and its width seen from above. */
type Bridge = { x: number; from: number; to: number };
export const BRIDGE_END = 115;

export type Scene = { parts: Part[]; beds: Bed[]; level: number; bridge: Bridge | null };

const part = (kind: Kind, ...box: Box): Part => ({ kind, box });

/** How far the backs of the front seats lean forward, in degrees, and the height of their foot. */
export const LEAN = 20;
export const FOOT_HEIGHT = 30;

/** Where the backs of the front seats end, at their foot, and where the beds start, against them. */
const SEATS_END = 80;
const BED_START = SEATS_END + 1;

/** A front seat, moved forward, its back leaning, from `y`, the side of its cushion. */
const frontSeat = (y: number): Part[] => {
  const foot = SEATS_END - 7;
  return [
    part('seat', SEATS_END - 52, SEATS_END - 6, y, y + 50, 0, FOOT_HEIGHT),
    { ...part('seat', SEATS_END - 14, SEATS_END, y + 2, y + 48, FOOT_HEIGHT, 92), foot },
    { ...part('head', SEATS_END - 12, SEATS_END - 3, y + 14, y + 36, 93, 105), foot },
  ];
};
/** Where the cushion of the driver's seat starts, across the car. */
export const DRIVER_SIDE = 80;
/** Both front seats are moved forward: the driver's stays free, to go back to its place for driving. */
const DRIVER = frontSeat(DRIVER_SIDE);
const PASSENGER = frontSeat(10);
/** The passenger's seat laid flat backwards, its back on the way to the bench, seen from the side. */
export const LAID_SEAT: Box[] = [
  [16, 62, 10, 60, 0, BENCH_LEVEL],
  [60, 114, 12, 58, BENCH_LEVEL - 12, BENCH_LEVEL],
  [115, 125, 24, 46, BENCH_LEVEL - 11, BENCH_LEVEL - 1],
];
/** The rear seat that stays up, beside a bed for one. */
const REAR_SEAT = [
  part('seat', 150, 198, 91, 136, 0, BENCH_LEVEL),
  part('seat', 190, 204, 92, 135, BENCH_LEVEL, 96),
  part('head', 192, 201, 103, 124, 97, 112),
];
const BOOT = part('boot', 205, 290, 4, 136, 0, BENCH_LEVEL);
const WHOLE_BENCH = part('fold', 112, 205, 4, 136, 0, BENCH_LEVEL);
const LARGE_PART = part('fold', 112, 205, 4, 88, 0, BENCH_LEVEL);

/** The corners of a part in profile, [x, z]: front and back at its foot, then back and front at its top. */
export function profileOf({ box, foot }: Part): [number, number][] {
  const [x0, x1] = box;
  const [z0, z1] = box.slice(4) as [number, number];
  const corners = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ] as const;
  if (foot === undefined) return corners.map(([x, z]) => [x, z]);
  const angle = (LEAN * Math.PI) / 180;
  return corners.map(([x, z]) => [
    foot + (x - foot) * Math.cos(angle) - (z - FOOT_HEIGHT) * Math.sin(angle),
    FOOT_HEIGHT + (x - foot) * Math.sin(angle) + (z - FOOT_HEIGHT) * Math.cos(angle),
  ]);
}

/** The wheel arches, on both sides of the boot: they stand out beside every mattress, that of a kit too. */
const ARCH = { start: 206, end: 266, depth: 18, height: 58 };
export const ARCHES: [Box, Box] = [
  [ARCH.start, ARCH.end, 0, ARCH.depth, 0, ARCH.height],
  [ARCH.start, ARCH.end, CABIN.width - ARCH.depth, CABIN.width, 0, ARCH.height],
];

/**
 * The straight pieces of a mattress: whole up to the wheel arches, then cut between them, up to the tailgate, never
 * tapered (the author, 2026-12-28); a single one when nothing is in its way.
 */
export function piecesOf(bed: Bed): Bed[] {
  const [x0, x1, y0, y1] = bed;
  const margin = ARCH.depth + 1;
  const [from, to] = [Math.max(y0, margin), Math.min(y1, CABIN.width - margin)];
  if (from === y0 && to === y1) return [bed];
  const cut = ARCH.start - 2;
  return [
    [x0, cut, y0, y1],
    [cut, x1, from, to],
  ];
}

/** The outline of a mattress from above, clockwise: a rectangle, or one with a step at a wheel arch. */
export function outlineOf(bed: Bed): Corner[] {
  const pieces = piecesOf(bed);
  const corners = [
    ...pieces.flatMap(([x0, x1, y0]): Corner[] => [
      [x0, y0],
      [x1, y0],
    ]),
    ...pieces.toReversed().flatMap(([x0, x1, , y1]): Corner[] => [
      [x1, y1],
      [x0, y1],
    ]),
  ];
  // On its straight side, the two pieces share a corner that is not one.
  return corners.filter(([x, y], index) => {
    const others = corners.filter(other => other !== corners[index]);
    return others.every(other => !(other[0] === x && other[1] === y));
  });
}

const FOR_TWO: Bed[] = [
  [BED_START, 288, 5, 69],
  [BED_START, 288, 71, 135],
];

export const SCENES: Record<DrawnLayout, Scene> = {
  'deux-places-arriere': {
    parts: [...DRIVER, ...PASSENGER, WHOLE_BENCH, BOOT],
    beds: FOR_TWO,
    level: BENCH_LEVEL,
    bridge: { x: BED_START, from: 5, to: 135 },
  },
  'une-place-arriere': {
    parts: [...DRIVER, ...PASSENGER, LARGE_PART, BOOT, ...REAR_SEAT],
    beds: [[BED_START, 288, 8, 74]],
    level: BENCH_LEVEL,
    bridge: { x: BED_START, from: 8, to: 74 },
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
    parts: [...DRIVER, ...PASSENGER, part('boot', SEATS_END, 290, 4, 136, 0, 16)],
    beds: FOR_TWO,
    level: 16,
    bridge: null,
  },
  caisson: {
    parts: [
      ...DRIVER,
      ...PASSENGER,
      WHOLE_BENCH,
      part('case', 205, 290, ARCH.depth + 2, CABIN.width - ARCH.depth - 2, 0, BOX_LEVEL),
    ],
    beds: FOR_TWO,
    level: BOX_LEVEL,
    bridge: null,
  },
};
