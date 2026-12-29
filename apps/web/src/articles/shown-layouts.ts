/** DEC-415, DEC-419: which layouts of the bed a vehicle sheet shows. Plain functions, without the DOM. */
import type { StandardLayout } from '@mva/shared';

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
 * DEC-419: only the beds that fit, those for one person first, the most frequent case; without any, the ones that are too
 * tight, which say why the car isn't one to sleep in.
 */
export function shownLayouts(layouts: StandardLayout[]): ShownLayout[] {
  const ranked = layouts.map((layout, index) => ({ layout, index }));
  const fitting = ranked.filter(({ layout }) => isFitting(layout));
  const shown =
    fitting.length > 0 ? fitting : ranked.filter(({ layout }) => layout.status === 'impossible');
  return shown.toSorted((first, second) => Number(isForTwo(first)) - Number(isForTwo(second)));
}
