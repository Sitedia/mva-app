/**
 * DEC-415: what the page says of the four layouts of a vehicle sheet, and the addresses of their drawings. The views from
 * above and from the side bear the sizes of the car (`/images/lit/<language>/<sheet>-<n>.svg?v=<version>`, DEC-400,
 * then `-side`); the one in volume is the same for every car (`/images/lit/<language>/dessin-<layout>.svg`).
 * Plain functions, no DOM.
 */
import type {
  AnswerWarning,
  GetArticleAnswer,
  Language,
  LayoutCheck,
  StandardLayout,
  VehicleSizes,
} from '@mva/shared';
import type { Messages } from '@/messages/fr';
import { DRAWN_LAYOUTS, type DrawnLayout } from './bed-scene';
import { svgImage } from './bed-svg';
import { SIDE_FRAME, TOP_FRAME, sideView, topView } from './bed-views';
import { VOLUME_FRAME, volumeView } from './bed-volume';
import { isFitting, shownLayouts, type DiscouragedLayout, type Reason } from './shown-layouts';
import { sizeText } from './vehicle-sizes';

/** The views that bear the sizes of the car. */
export type CarView = 'top' | 'side';
export type View = 'volume' | CarView;

export const FRAMES = {
  volume: VOLUME_FRAME,
  top: TOP_FRAME,
  side: SIDE_FRAME,
} as const;

/** The box of a kit is drawn as a box; a car without its rear seats, as the bare floor that they leave. */
export function drawnLayoutOf({ layout, variant }: StandardLayout): DrawnLayout {
  if (variant === 'a-creer') return layout === 'deux-places-arriere' ? 'caisson' : layout;
  if (variant === 'pack' || variant === 'caisson') return 'caisson';
  return variant === 'sieges-retires' ? 'plancher-fourgonnette' : layout;
}

/** A bed of a sheet: its rank among all of them, and what its drawing says. */
type Drawn = { layout: StandardLayout; index: number; view?: CarView };
type Place = { language: Language; code: string; messages: Messages };

/**
 * The nth bed of a sheet, from above by default (DEC-400), with the version of its drawing: another bed may take its rank
 * and its sizes may change, and a cache would then show the former drawing for a day (DEC-434).
 */
export function carDrawingPath(
  { language, code, messages }: Place,
  { layout, index, view = 'top' }: Drawn,
): string {
  const suffix = view === 'top' ? '' : `-${view}`;
  const version = drawingVersion(carDrawing(layout, view, messages));
  return `/images/lit/${language}/${code}-${index + 1}${suffix}.svg?v=${version}`;
}

/** A short fingerprint of a drawing (FNV-1a, 32 bits): it tells two drawings apart, and protects nothing. */
export function drawingVersion(svg: string): string {
  let hash = 0x81_1c_9d_c5;
  for (const character of svg) {
    hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), 0x01_00_01_93);
  }
  return (hash >>> 0).toString(36);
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

/** The bed from above or from the side, with the sizes measured in this car, and no line without one. */
export function carDrawing(layout: StandardLayout, view: CarView, messages: Messages): string {
  const { words } = messages.vehicleSizes.layouts;
  const sizeOf = (criterion: LayoutCheck['criterion']) => {
    const check = layout.checks.find(item => item.criterion === criterion);
    return !check || check.value === null ? '' : sizeOfCheck(check, messages);
  };
  const footWidth = sizeOf('footWidth');
  const draw = { top: topView, side: sideView }[view];
  return svgImage(
    FRAMES[view],
    draw(drawnLayoutOf(layout), {
      ...words,
      length: sizeOf('length'),
      width: footWidth || sizeOf('width'),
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
  messages: Messages,
): string[] {
  const layouts = vehicleSizes && 'layouts' in vehicleSizes ? vehicleSizes.layouts : [];
  return layouts
    .map((layout, index) =>
      isFitting(layout) ? carDrawingPath({ language, code, messages }, { layout, index }) : null,
    )
    .filter(path => path !== null);
}

/** « Deux places à l’arrière », « Deux places à l’arrière avec le kit Voiture de Tchao Tchao » (DEC-424). */
export function layoutName({ layout, variant, kit }: StandardLayout, messages: Messages): string {
  const { names, variantNames, kitName, homemadeName, idea } = messages.vehicleSizes.layouts;
  if (variant === 'a-creer') return layout === 'deux-places-arriere' ? idea.two : idea.one;
  if (kit) return kit.name === null ? homemadeName(kit.maker) : kitName(kit.name, kit.maker);
  return variant === 'pack' || variant === 'sieges-retires' ? variantNames[variant] : names[layout];
}

/** How the bed is made: that of its variant when it has its own, else that of its layout. */
export function layoutText(bed: StandardLayout, messages: Messages): string {
  const { texts, idea } = messages.vehicleSizes.layouts;
  const key = layoutVariant(bed);
  return key === 'a-creer' ? idea.text : texts[key];
}

/**
 * DEC-423: the panel « Sécurité » of the sheet of a car starts with what holds for its beds: the driver's seat always free,
 * and its kit stowed before driving; then the rules in play.
 */
export function withBedSafety(
  safety: AnswerWarning[],
  sizes: VehicleSizes | null,
  messages: Messages,
): AnswerWarning[] {
  const layouts = shownLayouts(sizes && 'layouts' in sizes ? sizes.layouts : []);
  if (layouts.length === 0) return safety;
  const { driver, stowing } = messages.vehicleSizes.layouts.warnings;
  const hasKit = layouts.some(
    ({ layout: { variant } }) =>
      variant === 'pack' || variant === 'caisson' || variant === 'a-creer',
  );
  return [
    { rule: 'siege-conducteur-libre', text: driver, link: null },
    ...(hasKit ? [{ rule: 'kit-range-avant-de-rouler', text: stowing, link: null }] : []),
    ...safety,
  ];
}

/** DEC-422: what this kind of bed is good for: a kit, a bed for one person, or a bed for two. */
export function layoutAdvantages(
  { layout, variant }: StandardLayout,
  messages: Messages,
): readonly string[] {
  const { kit, homemade, onePerson, twoPeople } = messages.vehicleSizes.layouts.advantages;
  if (variant === 'pack') return kit;
  if (variant === 'caisson' || variant === 'a-creer') return homemade;
  return layout === 'une-place-arriere' || layout === 'une-place-passager' ? onePerson : twoPeople;
}

/** « Budget : environ 180 € », in the numbers of the language; null when nobody knows it (DEC-425). */
export function layoutBudget({ budget }: StandardLayout, messages: Messages): string | null {
  if (!budget) return null;
  const euros = new Intl.NumberFormat(messages.site.locale, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  });
  return messages.vehicleSizes.layouts.budget(euros.format(budget.amount));
}

/** The key of the words of a bed: its variant, but the seat bridge, which is the usual way. */
export function layoutVariant({ layout, variant }: StandardLayout) {
  return variant && variant !== 'pont' ? variant : layout;
}

/** From this length, the bed takes everybody. */
const ANY_SIZE = 2;

/**
 * The tallest person that the bed takes, its measured length; null for a bed seen in a video that nobody measured (DEC-424).
 */
export function layoutAnswer(bed: StandardLayout, messages: Messages): string | null {
  const text = messages.vehicleSizes.layouts;
  const check = bed.checks.find(item => item.criterion === 'length');
  if (!check || check.value === null) return null;
  const isSure = check.value >= ANY_SIZE && check.note !== 'estimee';
  return isSure ? text.anySize : text.tallest(sizeOfCheck(check, messages));
}

/** DEC-429: the words of a bed that isn't recommended: why, in a few words then in full, and what to do instead. */
export function discouragedWords(
  { layout, reason, isWholeRear }: DiscouragedLayout,
  { hasOther, messages }: { hasOther: boolean; messages: Messages },
): { name: string; short: string; why: string; instead: string } {
  const text = messages.vehicleSizes.layouts.discouraged;
  return {
    name: isWholeRear ? text.rear : layoutName(layout, messages),
    ...reasonWords(reason, messages),
    instead: hasOther ? text.seeOthers : text.noOther,
  };
}

/** Under a mattress of 5 cm, what is left below the ceiling, when it was measured without one. */
const LEAST_ABOVE_MATTRESS = 0.6;

function reasonWords(reason: Reason, messages: Messages): { short: string; why: string } {
  const text = messages.vehicleSizes.layouts.discouraged;
  const { criterion, value, load, minimum } = reason;
  if (criterion === 'bench') return text.bench;
  if (criterion === 'seat') {
    const weight = messages.vehicleSizes.layouts.weight(load ?? 0);
    return { short: text.seat.short(weight), why: text.seat.why(weight) };
  }
  const least = criterion === 'headroom' ? LEAST_ABOVE_MATTRESS : (minimum ?? 0);
  const mattress = criterion === 'headroom' ? (minimum ?? least) - least : 0;
  const size =
    mattress > 0
      ? messages.vehicleSizes.layouts.about(meters((value ?? 0) - mattress, messages))
      : sizeOfCheck(reason, messages);
  const { short, why } = criterion === 'headroom' ? text.ceiling : text.length;
  return { short: short(size), why: why(size, meters(least, messages)) };
}

const CRITERIA = ['length', 'headWidth', 'footWidth', 'headroom', 'bench', 'seat', 'bootDepth'];

/**
 * The width of a bed for one is said at its shoulders, where it is whole: every mattress is narrower between the wheel
 * arches (the author, 2026-12-28).
 */
function atShoulders(check: LayoutCheck): LayoutCheck {
  return check.criterion === 'width' ? { ...check, criterion: 'headWidth' } : check;
}

/** What was measured of a bed, always in the same order, then what its seats allow; never what is missing. */
export function orderedChecks({ checks }: StandardLayout): LayoutCheck[] {
  return checks
    .filter(({ status }) => status !== 'a-verifier')
    .map(check => atShoulders(check))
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
  const { criterion, value, note, versions, load } = check;
  if (load !== null) return messages.vehicleSizes.layouts.atMost(load);
  const seats =
    note === 'monobloc' || note === 'option' ? notes[note] : goodWords(criterion, messages);
  const main = value === null ? seats : sizeOfCheck(check, messages);
  return versions.length > 0 ? `${main}, ${only(versions.join(', '))}` : main;
}

function goodWords(criterion: LayoutCheck['criterion'], messages: Messages): string {
  const { split, flat } = messages.vehicleSizes.layouts;
  return criterion === 'bench' ? split : flat;
}

/** « 1,90 m », or « environ 1,90 m » for an estimated length (DEC-427). */
function sizeOfCheck({ value, note }: LayoutCheck, messages: Messages): string {
  const size = meters(value ?? 0, messages);
  return note === 'estimee' ? messages.vehicleSizes.layouts.about(size) : size;
}

export function meters(value: number, { site, vehicleSizes }: Messages): string {
  return sizeText({ min: value, max: value }, site.locale, vehicleSizes.range);
}
