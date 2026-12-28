/**
 * DEC-415: the bed from above, from the side, and in section from the tailgate: the drawings of the author's board. The
 * words and the sizes come from the caller, in the language of the page.
 */
import {
  BENCH_LEVEL,
  CABIN,
  MATTRESS,
  SCENES,
  type Bed,
  type Box,
  type DrawnLayout,
  type Part,
  type Scene,
} from './bed-scene';
import {
  BLUE,
  DASHED,
  GREY,
  INK,
  LIGHT_BLUE,
  LINE,
  MUTED,
  horizontalSize,
  textAt,
  verticalSize,
} from './bed-svg';

/** The words on a drawing; a measured size is written in place of the word of its line, and an empty one has no line. */
export type DrawingWords = {
  front: string;
  tailgate: string;
  bridge: string;
  shortBridge: string;
  box: string;
  length: string;
  width: string;
  height: string;
  /** The width at the shoulders, on the bed itself: a measured size only. */
  shoulders?: string;
  /** True when the width is that of the car, between its wheel arches, and not that of the bed. */
  isWidthOfCar?: boolean;
};

const { width: W, length: L, height: H } = CABIN;
const CAR =
  'M-62 58 Q-60 44 -30 39 L4 34 Q40 2 70 0 L236 0 Q262 1 274 14 L292 60 Q296 72 294 104 L290 118 H-58 Q-66 100 -62 58Z';

export const TOP_FRAME = { x: -30, y: -26, width: L + 122, height: W + 62 };
export const SIDE_FRAME = { x: -80, y: -10, width: 400, height: 158 };
export const REAR_FRAME = { x: -50, y: -14, width: 240, height: 168 };

/** Between the wheel arches. */
const ARCHES: [number, number] = [5, W - 5];

const isFlat = ({ kind }: Part) => kind === 'fold' || kind === 'case';
const FILLS: Record<Part['kind'], string> = {
  case: '#dcdcdc',
  seat: GREY,
  head: GREY,
  fold: '#ffffff',
  boot: '#ffffff',
};

export function topView(layout: DrawnLayout, words: DrawingWords): string {
  const { parts, beds, bridge } = SCENES[layout];
  const [y0, y1] = words.isWidthOfCar ? ARCHES : widthOf(beds);
  const x0 = Math.min(...beds.map(bed => bed[0]));
  const x1 = Math.max(...beds.map(bed => bed[1]));
  return [
    `<path d="M-6 10 Q-26 ${W / 2} -6 ${W - 10} Q0 ${W + 2} 14 ${W + 2} H${L - 14} Q${L + 2} ${W + 2} ${L + 2} ${W - 14} V14 Q${L + 2} -2 ${L - 14} -2 H14 Q0 -2 -6 10Z" fill="#ffffff" stroke="${INK}" stroke-width="2"/>`,
    `<path d="M0 12 Q-14 ${W / 2} 0 ${W - 12} L13 ${W - 8} V8Z" fill="${LINE}"/><circle cx="24" cy="105" r="13" fill="none" stroke="${MUTED}" stroke-width="2"/>`,
    ...parts.filter(({ kind }) => kind !== 'boot').map(item => partFromAbove(item)),
    ...[-1, W - 6].map(
      y => `<rect x="208" y="${y}" width="58" height="7" rx="3" fill="${MUTED}"/>`,
    ),
    ...beds.map(bed => bedFromAbove(bed)),
    bridge
      ? `<rect x="89" y="${bridge.from}" width="26" height="${bridge.to - bridge.from}" rx="4" fill="${INK}" opacity="0.16"/><path d="M102 -4V${bridge.from + 4}" stroke="${INK}" stroke-width="0.9"/>` +
        textAt(102, -9, words.bridge, { weight: 500 })
      : '',
    words.shoulders ? shouldersFromAbove(x0, widthOf(beds), words.shoulders) : '',
    words.length === '' ? '' : horizontalSize(x0, x1, W + 14, words.length),
    words.width &&
      verticalSize(L + 13, { from: y0, to: y1 }, words.width, { offset: 7, anchor: 'start' }),
    textAt(-4, -12, words.front, { anchor: 'start', color: MUTED }),
    textAt(L, -12, words.tailgate, { anchor: 'end', color: MUTED }),
  ].join('');
}

/** Across the shoulders, its size between the two sleepers, clear of the edge of their mattresses. */
function shouldersFromAbove(x0: number, [y0, y1]: [number, number], size: string): string {
  const x = x0 + 46;
  return (
    `<rect x="${x + 3}" y="${(y0 + y1) / 2 - 8}" width="42" height="16" rx="4" fill="${LIGHT_BLUE}"/>` +
    verticalSize(x, { from: y0 + 2, to: y1 - 2 }, size, { offset: 6, anchor: 'start' })
  );
}

function partFromAbove({ kind, box }: Part): string {
  const [x0, x1, y0, y1] = box;
  const isFold = kind === 'fold';
  return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="5" fill="${FILLS[kind]}" stroke="${isFold ? LINE : MUTED}" stroke-width="1"${isFold ? DASHED : ''}/>`;
}

function bedFromAbove([x0, x1, y0, y1]: Bed): string {
  const middle = (y0 + y1) / 2;
  const head = x0 + 16;
  const end = x0 + Math.min(172, x1 - x0 - 8);
  return [
    `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="6" fill="${LIGHT_BLUE}" stroke="${BLUE}" stroke-width="1.6"/>`,
    `<rect x="${head - 13}" y="${middle - 21}" width="26" height="42" rx="6" fill="#ffffff" stroke="${BLUE}" stroke-width="0.8"/>`,
    `<path d="M${head + 13} ${middle - 20} Q${head + 22} ${middle - 23} ${head + 40} ${middle - 18} L${end} ${middle - 9} Q${end + 4} ${middle} ${end} ${middle + 9} L${head + 40} ${middle + 18} Q${head + 22} ${middle + 23} ${head + 13} ${middle + 20} Z" fill="${BLUE}" opacity="0.32"/>`,
    `<circle cx="${head}" cy="${middle}" r="10" fill="${BLUE}" opacity="0.75"/>`,
  ].join('');
}

export function sideView(layout: DrawnLayout, words: DrawingWords): string {
  const { parts, beds, level, bridge } = SCENES[layout];
  const seats = parts.filter(part => !isFlat(part) && part.kind !== 'boot');
  const mattressTop = H - level - 10 - MATTRESS;
  const hasRearSeat = beds.length === 1;
  return [
    sideOfCar(),
    ...parts
      .filter(({ kind }) => kind === 'fold')
      .map(({ box }) => boxFromSide(box, '#ffffff', LINE, DASHED)),
    underBed(layout, level, words.box),
    bridge ? foldedBench(mattressTop + MATTRESS) : '',
    ...seats.filter(({ box }) => box[3] < 70).map(({ box }) => boxFromSide(box, GREY, MUTED)),
    sleeper(beds, mattressTop),
    ...seats.filter(({ box }) => box[3] >= 70).map(({ box }) => boxFromSide(box, GREY, MUTED)),
    bridge
      ? `<rect x="89" y="${mattressTop + MATTRESS}" width="26" height="5" rx="2" fill="${INK}"/><path d="M97 ${mattressTop + MATTRESS + 5}V${mattressTop + MATTRESS + 22}" stroke="${INK}" stroke-width="0.9"/>` +
        textAt(97, mattressTop + MATTRESS + 32, words.shortBridge, { weight: 500 })
      : '',
    words.height &&
      verticalSize(hasRearSeat ? 140 : 172, { from: 8, to: mattressTop - 1 }, words.height, {
        offset: 6,
        anchor: 'start',
        shift: -8,
      }),
  ].join('');
}

function sideOfCar(): string {
  return [
    `<path d="${CAR}" fill="#ffffff" stroke="${INK}" stroke-width="2"/><path d="M12 36 Q44 8 72 7 L234 7 Q256 8 266 18 L280 52 H12Z" fill="#f6f6f6" stroke="${LINE}"/><path d="M4 40 L22 44 V74 H4Z" fill="${LINE}"/>`,
    ...[-18, 236].map(
      x =>
        `<circle cx="${x}" cy="118" r="24" fill="#ffffff" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="118" r="11" fill="${GREY}" stroke="${MUTED}"/>`,
    ),
    `<path d="M8 112 H290" stroke="${LINE}"/>`,
  ].join('');
}

function boxFromSide(box: Box, fill: string, stroke: string, dash = ''): string {
  const [x0, x1] = box;
  const [z0, z1] = box.slice(4) as [number, number];
  return `<rect x="${x0}" y="${H - z1 - 10}" width="${x1 - x0}" height="${z1 - z0}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1"${dash}/>`;
}

/** Under the bed, over the boot: the box and its legs, or the folded bench level with it. */
function underBed(layout: DrawnLayout, level: number, box: string): string {
  const top = H - level;
  if (layout === 'caisson') {
    return (
      `<rect x="205" y="${top - 10}" width="82" height="${level}" rx="3" fill="#dcdcdc" stroke="${MUTED}"/>` +
      textAt(246, top + 14, box, { weight: 500 }) +
      `<path d="M112 ${top - 7}H205M118 ${top - 7}V${H - BENCH_LEVEL - 10}M160 ${top - 7}V${H - BENCH_LEVEL - 10}" stroke="${INK}" stroke-width="1.4" fill="none"/>`
    );
  }
  return level > 20
    ? `<rect x="205" y="${top - 10}" width="84" height="${level}" fill="#ffffff" stroke="${LINE}"${DASHED}/>`
    : '';
}

/** The back of the bench laid flat, right after the seat bridge, over its seat: the two carry the bed in one line. */
function foldedBench(top: number): string {
  const seat = top + 9;
  return [
    `<rect x="150" y="${seat}" width="48" height="${H - 10 - seat}" rx="4" fill="${GREY}" stroke="${MUTED}"/>`,
    `<rect x="115" y="${top}" width="90" height="9" rx="3" fill="${GREY}" stroke="${MUTED}"/>`,
  ].join('');
}

function sleeper(beds: Scene['beds'], top: number): string {
  const x0 = Math.min(...beds.map(bed => bed[0]));
  const x1 = Math.min(Math.max(...beds.map(bed => bed[1])), 287);
  const length = Math.min(172, x1 - x0 - 8);
  const head = x0 + 14;
  return [
    `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${MATTRESS}" rx="4" fill="${LIGHT_BLUE}" stroke="${BLUE}" stroke-width="1.6"/>`,
    `<path d="M${head + 10} ${top - 1} Q${head + 14} ${top - 19} ${head + 40} ${top - 18} L${head + length - 30} ${top - 9} L${head + length - 14} ${top - 13} V${top - 1}Z" fill="${BLUE}" opacity="0.32"/>`,
    `<circle cx="${head}" cy="${top - 10}" r="9.5" fill="${BLUE}" opacity="0.75"/>`,
  ].join('');
}

/** Seen from the tailgate, the side of the passenger, at the top of the view from above, is on the right. */
function mirrored([x0, x1, y0, y1]: Bed): Bed {
  return [x0, x1, W - y1, W - y0];
}

export function rearView(layout: DrawnLayout, words: DrawingWords): string {
  const { level } = SCENES[layout];
  const beds = SCENES[layout].beds.map(bed => mirrored(bed));
  const [y0, y1] = words.isWidthOfCar ? ARCHES : widthOf(beds);
  const isForTwo = beds.length === 2;
  const top = H - level - MATTRESS;
  return [
    `<path d="M14 8 Q18 -4 32 -5 H${W - 32} Q${W - 18} -4 ${W - 14} 8 L${W + 4} 56 Q${W + 8} 62 ${W + 8} 74 V${H + 2} H-8 V74 Q-8 62 -4 56Z" fill="#ffffff" stroke="${INK}" stroke-width="2"/>`,
    level === BENCH_LEVEL ? benchFromRear(isForTwo) : boxFromRear(level, words.box),
    ...[-7, W - 5].map(
      x => `<rect x="${x}" y="${H - 46}" width="12" height="46" rx="4" fill="${MUTED}"/>`,
    ),
    isForTwo ? '' : rearSeatFromRear(),
    ...beds.map(bed => bedFromRear(bed, top)),
    words.height &&
      verticalSize(isForTwo ? W / 2 : W - 82, { from: -3, to: top - 1 }, words.height, {
        offset: 6,
        anchor: 'start',
        shift: -12,
      }),
    words.width && horizontalSize(y0, y1, H + 14, words.width),
  ].join('');
}

/** The box, higher than the bench that it hides; nothing on the bare floor of a van. */
function boxFromRear(level: number, box: string): string {
  if (level < BENCH_LEVEL) return '';
  const top = H - level;
  return (
    `<rect x="8" y="${top}" width="${W - 16}" height="${level}" rx="3" fill="#dcdcdc" stroke="${MUTED}"/>` +
    textAt(W / 2, top + 30, box, { size: 12, weight: 500 })
  );
}

/** The seat of the bench and its back laid flat on it; beside a bed for one, the seat that stays up has its own. */
function benchFromRear(isForTwo: boolean): string {
  const from = isForTwo ? 7 : 52;
  const width = W - 7 - from;
  const top = H - BENCH_LEVEL;
  return [
    greyBox([from, top + 9, width, BENCH_LEVEL - 9]),
    greyBox([from, top, width, 9]),
    isForTwo ? '' : greyBox([7, top, 41, BENCH_LEVEL]),
  ].join('');
}

function greyBox([x, y, width, height]: [number, number, number, number]): string {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="4" fill="${GREY}" stroke="${MUTED}"/>`;
}

function rearSeatFromRear(): string {
  return `<rect x="5" y="${H - 96}" width="43" height="${96 - BENCH_LEVEL}" rx="5" fill="${GREY}" stroke="${MUTED}"/><rect x="16" y="${H - 112}" width="21" height="15" rx="4" fill="${GREY}" stroke="${MUTED}"/>`;
}

function bedFromRear(bed: Bed, top: number): string {
  const [y0, y1] = bed.slice(2) as [number, number];
  const middle = (y0 + y1) / 2;
  const isAtWall = y0 < 9;
  const cut = isAtWall || y1 > 132 ? 3 : 0;
  return [
    `<rect x="${y0 + (isAtWall ? 3 : 0)}" y="${top}" width="${y1 - y0 - cut}" height="${MATTRESS}" rx="4" fill="${LIGHT_BLUE}" stroke="${BLUE}" stroke-width="1.6"/>`,
    // The head is at the front of the car: drawn first, pale, it is seen through the body, which is before it.
    `<circle cx="${middle}" cy="${top - 10}" r="9" fill="${BLUE}" opacity="0.35"/>`,
    `<ellipse cx="${middle}" cy="${top - 9}" rx="21" ry="9" fill="${BLUE}" opacity="0.32"/>`,
  ].join('');
}

function widthOf(beds: Bed[]): [number, number] {
  return [Math.min(...beds.map(bed => bed[2])), Math.max(...beds.map(bed => bed[3]))];
}
