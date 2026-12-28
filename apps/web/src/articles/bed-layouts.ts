/**
 * DEC-415: what the page says of the four layouts of a vehicle sheet, and the addresses of their drawings. The view from
 * above bears the sizes of the car, at its own address (`/images/lit/<language>/<sheet>-<n>.svg`, DEC-400); the three
 * others are the same for every car (`/images/lit/<language>/schema-<layout>-<view>.svg`). Plain functions, no DOM.
 */
import type { GetArticleAnswer, Language, LayoutCheck, StandardLayout } from '@mva/shared';
import type { Messages } from '@/messages/fr';
import { DRAWN_LAYOUTS, type DrawnLayout } from './bed-scene';
import { svgImage } from './bed-svg';
import { REAR_FRAME, SIDE_FRAME, TOP_FRAME, rearView, sideView, topView } from './bed-views';
import { VOLUME_FRAME, volumeView } from './bed-volume';
import { sizeText } from './vehicle-sizes';

export const SHARED_VIEWS = ['volume', 'side', 'rear'] as const;
export type SharedView = (typeof SHARED_VIEWS)[number];
export type View = SharedView | 'top';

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

export function carDrawingPath(language: Language, code: string, index: number): string {
  return `/images/lit/${language}/${code}-${index + 1}.svg`;
}

export function sharedDrawingPath(
  language: Language,
  layout: DrawnLayout,
  view: SharedView,
): string {
  return `/images/lit/${language}/schema-${layout}-${view}.svg`;
}

const SHARED_FILE = /^schema-([a-z-]+)-(volume|side|rear)\.svg$/;

/** The view of a shared address; null for another one. */
export function sharedDrawingOf(file: string): { layout: DrawnLayout; view: SharedView } | null {
  const [, name, viewName] = SHARED_FILE.exec(file) ?? [];
  const layout = DRAWN_LAYOUTS.find(item => item === name);
  const view = SHARED_VIEWS.find(item => item === viewName);
  return layout && view ? { layout, view } : null;
}

export function sharedDrawing(layout: DrawnLayout, view: SharedView, messages: Messages): string {
  const { words } = messages.vehicleSizes.layouts;
  const draw = { volume: volumeView, side: sideView, rear: rearView }[view];
  return svgImage(FRAMES[view], draw(layout, words));
}

/** The bed from above, with the length and the width that were measured in this car. */
export function carDrawing(layout: StandardLayout, messages: Messages): string {
  const { words } = messages.vehicleSizes.layouts;
  const sizeOf = (...criteria: LayoutCheck['criterion'][]) => {
    const value = layout.checks.find(check => criteria.includes(check.criterion))?.value ?? null;
    return value === null ? '' : ` ${meters(value, messages)}`;
  };
  return svgImage(
    FRAMES.top,
    topView(drawnLayoutOf(layout), {
      ...words,
      length: `${words.length}${sizeOf('length')}`,
      // Alone beside its line, where the word and the size together would be cut.
      width: sizeOf('footWidth', 'width').trim() || words.width,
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
    .map((layout, index) => (isFitting(layout) ? carDrawingPath(language, code, index) : null))
    .filter(path => path !== null);
}

export function isFitting({ status }: StandardLayout): boolean {
  return status === 'possible' || status === 'juste';
}

/** « Deux places à l’arrière, avec un pont de siège ». */
export function layoutName({ layout, variant }: StandardLayout, messages: Messages): string {
  const text = messages.vehicleSizes.layouts;
  return variant ? `${text.names[layout]}, ${text.variants[variant]}` : text.names[layout];
}

/** How the bed is made: that of its variant when it has its own, else that of its layout. */
export function layoutText({ layout, variant }: StandardLayout, messages: Messages): string {
  const text = messages.vehicleSizes.layouts;
  return text.texts[variant && variant !== 'pont' ? variant : layout];
}

/** From this length, the bed takes everybody. */
const ANY_SIZE = 2;

/**
 * The tallest person that the bed takes, its measured length; what lacks or fails for a bed that isn't sure; and for a
 * car of the other kind, which cars the layout is for.
 */
export function layoutAnswer(bed: StandardLayout, messages: Messages): string {
  const text = messages.vehicleSizes.layouts;
  if (bed.status === 'sans-objet') {
    return bed.layout === 'plancher-fourgonnette' ? text.vanOnly : text.benchOnly;
  }
  if (bed.status === 'a-verifier' || bed.status === 'impossible') return text.statuses[bed.status];
  const length = bed.checks.find(check => check.criterion === 'length')?.value ?? ANY_SIZE;
  return length < ANY_SIZE ? text.tallest(meters(length, messages)) : text.anySize;
}

/** « Longueur : 1,16 m, il en faut 1,50 m », « Hauteur : à vérifier par l’auteur ». */
export function checkText(check: LayoutCheck, messages: Messages): string {
  const text = messages.vehicleSizes.layouts;
  const { criterion, status, value, note, versions, minimum } = check;
  const isMissing = status === 'a-verifier';
  const parts = [
    value !== null && meters(value, messages),
    value === null &&
      !isMissing &&
      (note === null || note === 'version') &&
      goodWords(criterion, messages),
    note !== null && note !== 'version' && note !== 'taille' && text.notes[note],
    versions.length > 0 && text.only(versions.join(', ')),
    minimum !== null && text.atLeast(meters(minimum, messages)),
    isMissing && text.missing,
  ];
  return text.criterion(text.criteria[criterion], parts.filter(Boolean).join(', '));
}

function goodWords(criterion: LayoutCheck['criterion'], messages: Messages): string {
  const { split, flat } = messages.vehicleSizes.layouts;
  return criterion === 'bench' ? split : flat;
}

function meters(value: number, { site, vehicleSizes }: Messages): string {
  return sizeText({ min: value, max: value }, 'bedLength', site.locale, vehicleSizes.range);
}
