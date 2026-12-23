/**
 * DEC-373, DEC-387, DEC-389: the drawing of a setup of the bed, to scale, in centimeters: from above, the floor and the mattress,
 * the tailgate on the right, with the seat bridge when the setup has one; from the side, the height left over the bed.
 * Only the measured sizes are written; the shape of the wheel arches is a sign, and the caption says so. The
 * corpus sends it only for a bed that somebody made, on measures that agree.
 */
import Box from '@mui/material/Box';
import type { BedLayout } from '@mva/shared';
import { drawingText, sizeText } from '@/articles/vehicle-sizes';
import type { Messages } from '@/messages/fr';

type Properties = {
  layout: BedLayout;
  drawing: NonNullable<BedLayout['drawing']>;
  messages: Messages;
};

/** The margins around the floor, where the sizes are written, in centimeters. */
const LEFT = 42;
const TOP = 26;
const GAP = 40;
const ARCH_LENGTH = 62;
/** What a seat bridge fills, behind the front seats: what the bridge of the author adds to his bed. */
const BRIDGE_LENGTH = 30;

export function VehicleDrawing({ layout, drawing, messages }: Properties) {
  const text = messages.vehicleSizes;
  const write = (meters: number) =>
    sizeText({ min: meters, max: meters }, 'bedLength', messages.site.locale, text.range);
  const length = toCm(drawing.length);
  const foot = toCm(drawing.footWidth);
  // Without a measured width at the head, the car is as wide as the widest of what is known.
  const head = Math.max(toCm(drawing.headWidth ?? 0), foot);
  const side = drawing.headroom === null ? null : toCm(drawing.headroom);
  const right = LEFT + length;
  const middle = TOP + head / 2;
  const sideTop = TOP + head + GAP;
  const height = side === null ? TOP + head + 22 : sideTop + side + 24;
  const bed = { length, foot, head };
  const hasBridge = layout.setup === 'pont';
  return (
    <Box component="figure" sx={{ m: 0 }}>
      <Box
        component="svg"
        viewBox={`0 0 ${right + 44} ${height}`}
        role="img"
        aria-label={drawingText(layout, write(drawing.length), text)}
        sx={drawingSx}
      >
        <text x={LEFT} y={12} className="title">
          {text.fromAbove}
        </text>
        <rect x={LEFT} y={TOP} width={length} height={head} className="car" />
        {[middle - foot / 2 - 9, middle + foot / 2].map(y => (
          <rect
            key={y}
            x={right - ARCH_LENGTH}
            y={y}
            width={ARCH_LENGTH - 8}
            height={9}
            rx={4}
            className="arch"
          />
        ))}
        <polygon points={mattressPoints(bed, right, middle)} className="bed" />
        {/* The bridge is under the mattress: its shade goes over it, or it would not be seen. */}
        {hasBridge && (
          <rect x={LEFT} y={TOP} width={BRIDGE_LENGTH} height={head} className="bridge" />
        )}
        <Vertical
          x={right + 5}
          from={middle - foot / 2}
          to={middle + foot / 2}
          text={write(drawing.footWidth)}
        />
        {drawing.headWidth !== null && (
          <Vertical
            x={LEFT - 5}
            from={TOP}
            to={TOP + toCm(drawing.headWidth)}
            text={write(drawing.headWidth)}
            isLeft
          />
        )}
        <Horizontal y={TOP + head + 7} from={LEFT} to={right} text={write(drawing.length)} />
        {side !== null && drawing.headroom !== null && (
          <>
            <text x={LEFT} y={sideTop - 10} className="title">
              {text.fromSide}
            </text>
            <path
              d={`M${LEFT} ${sideTop + side}V${sideTop}H${right - 14}L${right} ${sideTop + side}`}
              className="car"
            />
            <rect
              x={LEFT}
              y={sideTop + side - 10}
              width={length}
              height={10}
              rx={3}
              className="bed"
            />
            {hasBridge && (
              <rect
                x={LEFT}
                y={sideTop + side - 10}
                width={BRIDGE_LENGTH}
                height={10}
                className="bridge"
              />
            )}
            <Vertical
              x={LEFT + length / 2}
              from={sideTop}
              to={sideTop + side}
              text={write(drawing.headroom)}
            />
          </>
        )}
      </Box>
      <Box component="figcaption" sx={{ fontSize: 13, color: 'text.secondary' }}>
        {hasBridge && `${text.withBridge} `}
        {layout.setup === 'banquette' && `${text.withoutBridge} `}
        {text.caption}
      </Box>
    </Box>
  );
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

type SizeLine = { from: number; to: number; text: string };

function Vertical({
  x,
  from,
  to,
  text,
  isLeft = false,
}: SizeLine & { x: number; isLeft?: boolean }) {
  return (
    <>
      <path d={`M${x - 3} ${from}h6M${x} ${from}V${to}M${x - 3} ${to}h6`} className="size" />
      <text
        x={isLeft ? x - 5 : x + 5}
        y={(from + to) / 2 + 3}
        textAnchor={isLeft ? 'end' : 'start'}
      >
        {text}
      </text>
    </>
  );
}

function Horizontal({ y, from, to, text }: SizeLine & { y: number }) {
  return (
    <>
      <path d={`M${from} ${y - 3}v6M${from} ${y}H${to}M${to} ${y - 3}v6`} className="size" />
      <text x={(from + to) / 2} y={y + 12} textAnchor="middle">
        {text}
      </text>
    </>
  );
}

const drawingSx = {
  display: 'block',
  width: '100%',
  maxWidth: 480,
  height: 'auto',
  '& text': { fontSize: 9, fill: 'currentColor' },
  '& .title': { fontWeight: 500 },
  '& .car, & .size': { fill: 'none', stroke: 'currentColor' },
  '& .car': { strokeWidth: 1.5 },
  '& .size': { strokeWidth: 0.6 },
  '& .arch': { fill: 'currentColor', opacity: 0.35 },
  '& .bridge': { fill: 'currentColor', opacity: 0.18 },
  '& .bed': {
    fill: 'var(--mui-palette-secondary-light)',
    stroke: 'var(--mui-palette-secondary-main)',
    strokeWidth: 1,
  },
} as const;
