/** DEC-415: the bed in volume, seen from the back of the car, its driver's side open: the drawing of the author's board. */
import {
  CABIN,
  MATTRESS,
  SCENES,
  type Bed,
  type Box,
  type DrawnLayout,
  type Part,
  type Scene,
} from './bed-scene';
import { BLUE, GREY, INK, LIGHT_BLUE, LINE, MUTED, tenth } from './bed-svg';

type Point = [x: number, y: number];
type Faces = { top: string; side: string; back: string };
type Stroke = { stroke: string; width?: number; opacity?: number };

const { width: W, length: L, height: H } = CABIN;
const FACES: Record<Part['kind'], Faces & { stroke: string }> = {
  seat: { top: GREY, side: '#dadada', back: '#e4e4e4', stroke: MUTED },
  head: { top: GREY, side: '#dadada', back: '#e4e4e4', stroke: MUTED },
  fold: { top: '#ffffff', side: '#f3f3f3', back: '#f8f8f8', stroke: LINE },
  boot: { top: '#ffffff', side: '#f3f3f3', back: '#f8f8f8', stroke: LINE },
  case: { top: '#dcdcdc', side: '#cfcfcf', back: '#d6d6d6', stroke: MUTED },
};

export const VOLUME_FRAME = { x: -58, y: -182, width: 390, height: 266 };

export function volumeView(layout: DrawnLayout): string {
  const scene = SCENES[layout];
  return [cabin(), ...furniture(scene), dashboard(), bodywork()].join('');
}

/** Where a point of the cabin falls on the drawing. */
function project(x: number, y: number, z: number): Point {
  return [x * 0.8 + y * 0.62, -x * 0.2 + y * 0.4 - z * 0.92];
}

function pointsOf(points: Point[]): string {
  return points.map(([x, y]) => `${tenth(x)},${tenth(y)}`).join(' ');
}

function polygon(
  points: Point[],
  fill: string,
  { stroke, width = 1, opacity = 1 }: Stroke,
): string {
  return `<polygon points="${pointsOf(points)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" opacity="${opacity}"/>`;
}

function block([x0, x1, y0, y1, z0, z1]: Box, faces: Faces, stroke: Stroke): string {
  const p = project;
  const side: Point[] = [p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)];
  const back: Point[] = [p(x0, y0, z0), p(x0, y1, z0), p(x0, y1, z1), p(x0, y0, z1)];
  const top: Point[] = [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)];
  return (
    polygon(side, faces.side, stroke) +
    polygon(back, faces.back, stroke) +
    polygon(top, faces.top, stroke)
  );
}

/** The floor, the far side, and its window. */
function cabin(): string {
  const p = project;
  const floor = [p(0, 0, 0), p(L, 0, 0), p(L, W, 0), p(0, W, 0)];
  const side = [p(0, 0, 0), p(L, 0, 0), p(L, 0, 60), p(L - 22, 0, H), p(62, 0, H), p(0, 0, 62)];
  const window = [p(20, 0, 66), p(68, 0, H - 8), p(L - 28, 0, H - 8), p(L - 10, 0, 66)];
  return (
    polygon(floor, '#fafafa', { stroke: LINE }) +
    polygon(side, '#f6f6f6', { stroke: LINE }) +
    polygon(window, '#ffffff', { stroke: LINE })
  );
}

/** What is drawn first is behind: the boot, the folded bench, the bed, then the seats, the nearest last. */
function furniture({ parts, beds, level, bridge }: Scene): string[] {
  const drawn = [
    ...parts.map(item => ({
      rank: rankOf(item),
      z: item.box[4],
      svg: block(item.box, FACES[item.kind], { stroke: FACES[item.kind].stroke }),
    })),
    ...beds.map(bed => ({ rank: 2, z: level, svg: mattress(bed, level, bridge !== null) })),
  ];
  return drawn.toSorted((a, b) => a.rank - b.rank || a.z - b.z).map(item => item.svg);
}

function rankOf({ kind, box }: Part): number {
  if (kind === 'boot' || kind === 'case') return 0;
  if (kind === 'fold') return 1;
  if (box[0] > 120) return 3;
  return box[3] < 70 ? 4 : 5;
}

function mattress([x0, x1, y0, y1]: Bed, level: number, hasBridge: boolean): string {
  const faces = { top: LIGHT_BLUE, side: '#c5d6f3', back: '#d3e0f7' };
  const top = level + MATTRESS;
  return (
    block([x0, x1, y0, y1, level, top], faces, { stroke: BLUE, width: 1.6 }) +
    (hasBridge ? seatBridge(y0, y1, level) : '') +
    person([x0, x1, y0, y1], top)
  );
}

function seatBridge(y0: number, y1: number, level: number): string {
  const p = project;
  const top = level + MATTRESS;
  const shade = [p(90, y0, top), p(115, y0, top), p(115, y1, top), p(90, y1, top)];
  const edge = [p(90, y1, level - 5), p(115, y1, level - 5), p(115, y1, level), p(90, y1, level)];
  return (
    polygon(shade, INK, { stroke: 'none', width: 0, opacity: 0.18 }) +
    polygon(edge, INK, { stroke: INK, width: 0.5 })
  );
}

/** Someone of 1.75 m, the head toward the front. */
function person([x0, x1, y0, y1]: Bed, top: number): string {
  const p = project;
  const middle = (y0 + y1) / 2;
  const length = Math.min(172, x1 - x0 - 8);
  const head = x0 + 16;
  const pillow = [
    p(head - 12, middle - 20, top),
    p(head + 12, middle - 20, top),
    p(head + 12, middle + 20, top),
    p(head - 12, middle + 20, top),
  ];
  const outline = [
    [14, -19],
    [40, -18],
    [length - 16, -9],
    [length - 16, 9],
    [40, 18],
    [14, 19],
  ] as const;
  const body = outline.map(([x, y]) => p(head + x, middle + y, top + 3));
  const [x, y] = p(head, middle, top + 6);
  return (
    polygon(pillow, '#ffffff', { stroke: BLUE, width: 0.8 }) +
    polygon(body, BLUE, { stroke: 'none', width: 0, opacity: 0.36 }) +
    `<circle cx="${tenth(x)}" cy="${tenth(y)}" r="8.5" fill="${BLUE}" opacity="0.8"/>`
  );
}

function dashboard(): string {
  const p = project;
  const faces = { top: '#e4e4e4', side: '#d6d6d6', back: '#dcdcdc' };
  const bonnet = [p(-56, 0, 44), p(0, 0, 62), p(0, W, 62), p(-56, W, 44)];
  const front = [p(-56, 0, 44), p(-56, W, 44), p(-60, W, 0), p(-60, 0, 0)];
  const wing = [p(0, W, 62), p(-56, W, 44), p(-60, W, 0), p(0, W, 0)];
  return (
    block([0, 16, 0, W, 0, 60], faces, { stroke: MUTED }) +
    polygon(bonnet, '#ffffff', { stroke: INK, width: 1.6 }) +
    polygon(front, '#f3f3f3', { stroke: INK, width: 1.6 }) +
    polygon(wing, '#f3f3f3', { stroke: 'none', width: 0 })
  );
}

/** The wheels and the edges of the car. */
function bodywork(): string {
  const p = project;
  const wheels = [-22, 236].flatMap(center => [
    wheel(center, 23, '#ffffff', { stroke: INK, width: 1.6 }),
    wheel(center, 10, GREY, { stroke: MUTED }),
  ]);
  const near = [
    p(-60, W, 0),
    p(L, W, 0),
    p(L, W, 60),
    p(L - 22, W, H),
    p(62, W, H),
    p(0, W, 62),
    p(-56, W, 44),
  ];
  const far = [p(0, 0, 62), p(62, 0, H), p(L - 22, 0, H), p(L, 0, 60)];
  const across = (
    [
      [0, 62],
      [62, H],
      [L - 22, H],
      [L, 60],
    ] as const
  ).map(([x, z]) => {
    const [from, to] = [p(x, 0, z), p(x, W, z)];
    return `<path d="M${tenth(from[0])} ${tenth(from[1])}L${tenth(to[0])} ${tenth(to[1])}" stroke="${INK}" stroke-width="1.6"/>`;
  });
  return [
    ...wheels,
    `<polygon points="${pointsOf(near)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
    ...across,
    `<polyline points="${pointsOf(far)}" fill="none" stroke="${INK}" stroke-width="1.6"/>`,
  ].join('');
}

function wheel(center: number, radius: number, fill: string, stroke: Stroke): string {
  const points = Array.from({ length: 36 }, (_, step) => {
    const angle = (step * Math.PI) / 18;
    return project(center + radius * Math.cos(angle), W, -2 + radius * Math.sin(angle));
  });
  return polygon(points, fill, stroke);
}
