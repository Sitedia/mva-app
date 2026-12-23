/**
 * DEC-373, DEC-387, DEC-389: what the blocks of the sizes of a vehicle sheet show, from its measures only: a size that the corpus
 * doesn't know has no line. Plain functions, without the DOM.
 */
import type { BedLayout, SizesTable, VehicleSize, VehicleSizes } from '@mva/shared';
import type { Messages } from '@/messages/fr';

export type Table = Pick<SizesTable, 'versions' | 'rows'>;
type Cell = NonNullable<SizesTable['rows'][number]['cells'][number]>;
type Text = Messages['vehicleSizes'];

/** The setups and the common sizes; a sheet published before DEC-387 has its one table as its common sizes. */
export function blocksOf(sizes: VehicleSizes): {
  configurations: BedLayout[];
  common: Table | null;
} {
  return 'configurations' in sizes ? sizes : { configurations: [], common: sizes };
}

/** « 1,80 m », « 1,75 à 1,90 m », « 430 L », in the language of the page. */
export function sizeText(
  cell: Pick<Cell, 'min' | 'max'>,
  size: VehicleSize,
  locale: string,
  range: (from: string, to: string) => string,
): string {
  const isVolume = size === 'bootVolume';
  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: isVolume ? 0 : 2,
    maximumFractionDigits: isVolume ? 0 : 2,
  });
  const [from, to] = [format.format(cell.min), format.format(cell.max)];
  return `${from === to ? from : range(from, to)} ${isVolume ? 'L' : 'm'}`;
}

/** Under a size: its version, who measured it, and why its setup is not to be copied. */
export function cellNotes(cell: Cell, text: Text): string {
  return [
    cell.version,
    cell.nature && cell.nature !== 'calculee' && text.natures[cell.nature],
    cell.isCaution ? text.caution : null,
  ]
    .filter(Boolean)
    .join(', ');
}

/** The name of a column: its version, else « Mesure » alone, or the car itself beside its versions. */
export function columnName(
  table: Table,
  version: string | null,
  { text, car }: { text: Text; car: string },
): string {
  return version ?? (table.versions.length > 1 ? car : text.measure);
}

/** « Banquette rabattue », « Kit du constructeur (Pack Sleep) ». */
export function setupName({ setup, name }: BedLayout, text: Text): string {
  return name ? `${text.setups[setup]} (${name})` : text.setups[setup];
}

/** The drawing of a setup in one sentence, for whoever doesn't see it: the setup, then the length of the bed. */
export function drawingText(layout: BedLayout, length: string, text: Text): string {
  return `${text.drawing} ${setupName(layout, text)}. ${text.sizes.bedLength}: ${length}.`;
}
