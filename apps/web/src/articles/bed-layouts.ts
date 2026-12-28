/**
 * DEC-415: what the page says of the four layouts of a vehicle sheet, and the addresses of their drawings. The views from
 * above, from the side and from the tailgate bear the sizes of the car (`/images/lit/<language>/<sheet>-<n>.svg`, DEC-400,
 * then `-side` and `-rear`); the one in volume is the same for every car (`/images/lit/<language>/dessin-<layout>.svg`).
 * Plain functions, no DOM.
 */
import type { GetArticleAnswer, Language, LayoutCheck, StandardLayout } from '@mva/shared';
import type { Messages } from '@/messages/fr';
import { DRAWN_LAYOUTS, type DrawnLayout } from './bed-scene';
import { svgImage } from './bed-svg';
import { REAR_FRAME, SIDE_FRAME, TOP_FRAME, rearView, sideView, topView } from './bed-views';
import { VOLUME_FRAME, volumeView } from './bed-volume';
import { isFitting } from './shown-layouts';
import { sizeText } from './vehicle-sizes';

/** The views that bear the sizes of the car. */
export type CarView = 'top' | 'side' | 'rear';
export type View = 'volume' | CarView;

export const FRAMES = {
  volume: VOLUME_FRAME,
  top: TOP_FRAME,
  side: SIDE_FRAME,
  rear: REAR_FRAME,
} as const;

/** The box of a kit is drawn as a box; a car without its rear seats, as the bare floor that they leave. */
export function drawnLayoutOf({ layout, variant }: StandardLayout): DrawnLayout {
  if (variant === 'pack' || variant === 'caisson') return 'caisson';
  return variant === 'sieges-retires' ? 'plancher-fourgonnette' : layout;
}

/** The nth bed of a sheet: from above by default, the address that the search engines know (DEC-400). */
export function carDrawingPath(
  language: Language,
  code: string,
  { index, view = 'top' }: { index: number; view?: CarView },
): string {
  const suffix = view === 'top' ? '' : `-${view}`;
  return `/images/lit/${language}/${code}-${index + 1}${suffix}.svg`;
}

export function sharedDrawingPath(language: Language, layout: DrawnLayout): string {
  return `/images/lit/${language}/dessin-${layout}.svg`;
}

const SHARED_FILE = /^dessin-([a-z-]+)\.svg$/;

/** The layout of a shared address; undefined for another one. */
export function sharedDrawingOf(file: string): DrawnLayout | undefined {
  const [, name] = SHARED_FILE.exec(file) ?? [];
  return DRAWN_LAYOUTS.find(item => item === name);
}

export function sharedDrawing(layout: DrawnLayout): string {
  return svgImage(FRAMES.volume, volumeView(layout));
}

/** The bed from above, from the side or from the tailgate, with the sizes measured in this car, and no line without one. */
export function carDrawing(layout: StandardLayout, view: CarView, messages: Messages): string {
  const { words } = messages.vehicleSizes.layouts;
  const sizeOf = (criterion: LayoutCheck['criterion']) => {
    const value = layout.checks.find(check => check.criterion === criterion)?.value ?? null;
    return value === null ? '' : meters(value, messages);
  };
  const [length, footWidth] = [sizeOf('length'), sizeOf('footWidth')];
  const width = footWidth || sizeOf('width');
  const draw = { top: topView, side: sideView, rear: rearView }[view];
  return svgImage(
    FRAMES[view],
    draw(drawnLayoutOf(layout), {
      ...words,
      length: length && `${words.length} ${length}`,
      // Beside a vertical line, the size alone: the word and the size together would be cut.
      width: view === 'rear' ? width && `${words.width} ${width}` : width,
      height: sizeOf('headroom'),
      shoulders: sizeOf('headWidth'),
      isWidthOfCar: footWidth !== '',
    }),
  );
}

/** DEC-400: the drawings of the beds that fit, for a search of images. */
export function bedDrawingPaths(
  { code, vehicleSizes }: Pick<GetArticleAnswer, 'code' | 'vehicleSizes'>,
  language: Language,
): string[] {
  const layouts = vehicleSizes && 'layouts' in vehicleSizes ? vehicleSizes.layouts : [];
  return layouts
    .map((layout, index) => (isFitting(layout) ? carDrawingPath(language, code, { index }) : null))
    .filter(path => path !== null);
}

/** « Deux places à l’arrière », « Deux places à l’arrière avec kit ». */
export function layoutName({ layout, variant }: StandardLayout, messages: Messages): string {
  const { names, variantNames } = messages.vehicleSizes.layouts;
  return variant === 'pack' || variant === 'sieges-retires' ? variantNames[variant] : names[layout];
}

/** How the bed is made: that of its variant when it has its own, else that of its layout. */
export function layoutText(bed: StandardLayout, messages: Messages): string {
  return messages.vehicleSizes.layouts.texts[layoutVariant(bed)];
}

/** The key of the words of a bed: its variant, but the seat bridge, which is the usual way. */
export function layoutVariant({ layout, variant }: StandardLayout) {
  return variant && variant !== 'pont' ? variant : layout;
}

/** From this length, the bed takes everybody. */
const ANY_SIZE = 2;

/** The tallest person that the bed takes, its measured length; or that it is too tight. */
export function layoutAnswer(bed: StandardLayout, messages: Messages): string {
  const text = messages.vehicleSizes.layouts;
  if (!isFitting(bed)) return text.tooTight;
  const length = bed.checks.find(check => check.criterion === 'length')?.value ?? ANY_SIZE;
  return length < ANY_SIZE ? text.tallest(meters(length, messages)) : text.anySize;
}

const CRITERIA = ['length', 'width', 'footWidth', 'headWidth', 'headroom', 'bench', 'seat'];

/** What was measured of a bed, always in the same order, then what its seats allow; never what is missing. */
export function orderedChecks({ checks }: StandardLayout): LayoutCheck[] {
  return checks
    .filter(({ status }) => status !== 'a-verifier')
    .toSorted(
      (first, second) => CRITERIA.indexOf(first.criterion) - CRITERIA.indexOf(second.criterion),
    );
}

/** « Longueur : 1,16 m, il en faut 1,50 m ». */
export function checkText(check: LayoutCheck, messages: Messages): string {
  const text = messages.vehicleSizes.layouts;
  const { criterion, minimum } = check;
  const value = checkValue(check, messages);
  const least = minimum === null ? '' : `, ${text.atLeast(meters(minimum, messages))}`;
  return text.criterion(text.criteria[criterion], `${value}${least}`);
}

/** « 1,16 m », and the only versions it holds for: a size has no other word (the author, 2026-12-28). */
export function checkValue(check: LayoutCheck, messages: Messages): string {
  const { only, notes } = messages.vehicleSizes.layouts;
  const { criterion, value, note, versions } = check;
  const seats =
    note === 'monobloc' || note === 'option' ? notes[note] : goodWords(criterion, messages);
  const main = value === null ? seats : meters(value, messages);
  return versions.length > 0 ? `${main}, ${only(versions.join(', '))}` : main;
}

function goodWords(criterion: LayoutCheck['criterion'], messages: Messages): string {
  const { split, flat } = messages.vehicleSizes.layouts;
  return criterion === 'bench' ? split : flat;
}

export function meters(value: number, { site, vehicleSizes }: Messages): string {
  return sizeText({ min: value, max: value }, site.locale, vehicleSizes.range);
}
