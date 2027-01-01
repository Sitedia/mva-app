/** DEC-415, DEC-419: which layouts of the bed a vehicle sheet shows. Plain functions, without the DOM. */
import type { LayoutCheck, StandardLayout } from '@mva/shared';

export function isFitting({ status }: StandardLayout): boolean {
  return status === 'possible' || status === 'juste';
}

/** DEC-428: a kit to try, that nobody made in this car. */
export function isIdea({ variant }: StandardLayout): boolean {
  return variant === 'a-creer';
}

/** A layout to show, with its rank among all of them, which its drawing from above bears in its address. */
export type ShownLayout = { layout: StandardLayout; index: number };

const isForTwo = ({ layout }: ShownLayout): boolean => layout.layout === 'deux-places-arriere';

/**
 * DEC-419: only the beds that fit, those for one person first, the most frequent case.
 */
export function shownLayouts(layouts: StandardLayout[]): ShownLayout[] {
  return layouts
    .map((layout, index) => ({ layout, index }))
    .filter(({ layout }) => isFitting(layout))
    .toSorted((first, second) => Number(isForTwo(first)) - Number(isForTwo(second)));
}

/** Why a bed isn't recommended: a size, a limit of the manual, or a bench in one piece (DEC-445); never a missing measure. */
export type Reason = LayoutCheck & { criterion: 'length' | 'headroom' | 'seat' | 'bench' };

export function reasonOf({ status, checks }: StandardLayout): Reason | undefined {
  return status === 'impossible' ? checks.find(check => isReason(check)) : undefined;
}

function isReason(check: LayoutCheck): check is Reason {
  const { status, criterion, value, load, note } = check;
  if (status !== 'impossible') return false;
  if (criterion === 'bench') return note === 'monobloc';
  return criterion === 'seat'
    ? load !== null
    : (criterion === 'length' || criterion === 'headroom') && value !== null;
}

export type DiscouragedLayout = ShownLayout & { reason: Reason; isWholeRear: boolean };

/**
 * DEC-429: the beds that were studied and set aside, one per reason: in the back, one place and two that fail for the same
 * reason are one card.
 */
export function discouragedLayouts(layouts: StandardLayout[]): DiscouragedLayout[] {
  const found = layouts.flatMap((layout, index) => {
    const reason = reasonOf(layout);
    return reason ? { layout, index, reason } : [];
  });
  const isSame = (first: (typeof found)[number], second: (typeof found)[number]) =>
    first.reason.criterion === second.reason.criterion;
  return found
    .filter((item, rank) => found.findIndex(other => isSame(other, item)) === rank)
    .map(item => ({
      ...item,
      isWholeRear:
        isForTwo(item) &&
        found.some(other => isSame(other, item) && other.layout.layout === 'une-place-arriere'),
    }));
}
