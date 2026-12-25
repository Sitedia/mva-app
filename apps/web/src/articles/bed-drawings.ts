/**
 * DEC-373, DEC-387, DEC-389, DEC-400: the drawing of a setup of the bed, to scale, in centimeters, as an image of its
 * own, so that a search of images finds it: from above, the floor and the mattress, the tailgate on the right, with the
 * seat bridge when the setup has one; from the side, the height left over the bed. Only the measured sizes are written;
 * the shape of the wheel arches is a sign, and the caption says so. The corpus sends it only for a bed that somebody
 * made, on measures that agree.
 */
import type { BedLayout, GetArticleAnswer, Language } from '@mva/shared';
import type { Messages } from '@/messages/fr';
import { blocksOf, setupName, sizeText } from './vehicle-sizes';

export type Drawing = NonNullable<BedLayout['drawing']>;
type Size = { width: number; height: number };

/** The margins around the floor, where the sizes are written, in centimeters. */
const LEFT = 42;
const TOP = 44;
const GAP = 40;
const ARCH_LENGTH = 62;
/** What a seat bridge fills, behind the front seats: what the bridge of the author adds to his bed. */
const BRIDGE_LENGTH = 30;
/** Pixels per centimeter: an image wide enough for a screen of a phone. */
const SCALE = 4;

const INK = '#0d0d0d';
const BED = 'fill="#e3ecfa" stroke="#2f5aa8"';

export function bedDrawingPath(language: Language, code: string, index: number): string {
  return `/images/lit/${language}/${code}-${index + 1}.svg`;
}

/** The drawings of a vehicle sheet; none for another article. */
export function bedDrawingPaths(
  article: Pick<GetArticleAnswer, 'code' | 'vehicleSizes'>,
  language: Language,
): string[] {
  const setups = article.vehicleSizes ? blocksOf(article.vehicleSizes).configurations : [];
  return setups
    .map((setup, index) => setup.drawing && bedDrawingPath(language, article.code, index))
    .filter(path => path !== null);
}

/** The size of the image in pixels, so that the page keeps its place. */
export function drawingSize(drawing: Drawing): Size {
  const { width, height } = frameOf(drawing);
  return { width: width * SCALE, height: height * SCALE };
}

/** The image: black on white, whatever the theme of the page, since it is also seen away from it. */
export function bedDrawingSvg(
  car: string,
  layout: BedLayout,
  drawing: Drawing,
  messages: Messages,
): string {
  const text = messages.vehicleSizes;
  const write = (meters: number) =>
    sizeText({ min: meters, max: meters }, 'bedLength', messages.site.locale, text.range);
  const { width, height, length, foot, head, right } = frameOf(drawing);
  const middle = TOP + head / 2;
  const hasBridge = layout.setup === 'pont';
  const bridge = (y: number, high: number) =>
    hasBridge
      ? `<rect x="${LEFT}" y="${y}" width="${BRIDGE_LENGTH}" height="${high}" fill="${INK}" opacity="0.18"/>`
      : '';
  const arches = [middle - foot / 2 - 9, middle + foot / 2].map(
    y =>
      `<rect x="${right - ARCH_LENGTH}" y="${y}" width="${ARCH_LENGTH - 8}" height="9" rx="4" fill="${INK}" opacity="0.35"/>`,
  );
  const fromAbove = [
    title(12, `${car} : ${setupName(layout, text)}`),
    title(TOP - 14, text.fromAbove),
    `<rect x="${LEFT}" y="${TOP}" width="${length}" height="${head}" ${CAR}/>`,
    ...arches,
    `<polygon points="${mattressPoints({ length, foot, head }, right, middle)}" ${BED}/>`,
    // The bridge is under the mattress: its shade goes over it, or it would not be seen.
    bridge(TOP, head),
    vertical(right + 5, middle - foot / 2, middle + foot / 2, write(drawing.footWidth)),
    drawing.headWidth === null
      ? ''
      : vertical(LEFT - 5, TOP, TOP + toCm(drawing.headWidth), write(drawing.headWidth), 'end'),
    horizontal(TOP + head + 7, LEFT, right, write(drawing.length)),
  ];
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width * SCALE}" height="${height * SCALE}" font-family="Roboto, Arial, sans-serif" font-size="9" fill="${INK}">`,
    `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
    ...fromAbove,
    ...(drawing.headroom === null
      ? []
      : fromSide(TOP + head + GAP, { length, right, bridge }, drawing.headroom, {
          name: text.fromSide,
          size: write(drawing.headroom),
        })),
    '</svg>',
  ].join('');
}

const CAR = `fill="none" stroke="${INK}" stroke-width="1.5"`;

type Side = { length: number; right: number; bridge: (y: number, high: number) => string };

function fromSide(
  top: number,
  { length, right, bridge }: Side,
  headroom: number,
  text: { name: string; size: string },
): string[] {
  const bottom = top + toCm(headroom);
  return [
    title(top - 10, text.name),
    `<path d="M${LEFT} ${bottom}V${top}H${right - 14}L${right} ${bottom}" ${CAR}/>`,
    `<rect x="${LEFT}" y="${bottom - 10}" width="${length}" height="10" rx="3" ${BED}/>`,
    bridge(bottom - 10, 10),
    vertical(LEFT + length / 2, top, bottom, text.size),
  ];
}

function frameOf(drawing: Drawing) {
  const length = toCm(drawing.length);
  const foot = toCm(drawing.footWidth);
  // Without a measured width at the head, the car is as wide as the widest of what is known.
  const head = Math.max(toCm(drawing.headWidth ?? 0), foot);
  const right = LEFT + length;
  const side = drawing.headroom === null ? 22 : GAP + toCm(drawing.headroom) + 24;
  return { length, foot, head, right, width: right + 44, height: TOP + head + side };
}

type Bed = { length: number; foot: number; head: number };

/** The feet at the tailgate, where the wheel arches are. */
function mattressPoints(bed: Bed, right: number, middle: number): string {
  return [
    [right - bed.length, middle - bed.head / 2],
    [right - ARCH_LENGTH, middle - bed.foot / 2],
    [right, middle - bed.foot / 2],
    [right, middle + bed.foot / 2],
    [right - ARCH_LENGTH, middle + bed.foot / 2],
    [right - bed.length, middle + bed.head / 2],
  ]
    .map(point => point.join(','))
    .join(' ');
}

function toCm(meters: number): number {
  return Math.round(meters * 100);
}

function title(y: number, text: string): string {
  return `<text x="${LEFT}" y="${y}" font-weight="500">${escapeXml(text)}</text>`;
}

function vertical(
  x: number,
  from: number,
  to: number,
  text: string,
  anchor: 'start' | 'end' = 'start',
): string {
  const place = anchor === 'end' ? x - 5 : x + 5;
  return (
    sizeLine(`M${x - 3} ${from}h6M${x} ${from}V${to}M${x - 3} ${to}h6`) +
    `<text x="${place}" y="${(from + to) / 2 + 3}" text-anchor="${anchor}">${escapeXml(text)}</text>`
  );
}

function horizontal(y: number, from: number, to: number, text: string): string {
  return (
    sizeLine(`M${from} ${y - 3}v6M${from} ${y}H${to}M${to} ${y - 3}v6`) +
    `<text x="${(from + to) / 2}" y="${y + 12}" text-anchor="middle">${escapeXml(text)}</text>`
  );
}

function sizeLine(path: string): string {
  return `<path d="${path}" fill="none" stroke="${INK}" stroke-width="0.6"/>`;
}

function escapeXml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
