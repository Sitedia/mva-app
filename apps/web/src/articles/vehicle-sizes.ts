/**
 * DEC-373, DEC-387, DEC-389, DEC-416: what the blocks of the sizes of a vehicle sheet show, from its measures only: a size that the corpus
 * doesn't know has no line. Plain functions, without the DOM.
 */
import type { BedLayout, SizesTable, StandardLayout, VehicleSizes } from '@mva/shared';
import type { Messages } from '@/messages/fr';
import { isFitting, reasonOf } from './shown-layouts';

export type Table = Pick<SizesTable, 'versions' | 'rows'>;
export type Cell = NonNullable<SizesTable['rows'][number]['cells'][number]>;
type Text = Messages['vehicleSizes'];

/** The layouts, the setups and the common sizes; a sheet published before DEC-387 has its one table as its common sizes. */
export function blocksOf(sizes: VehicleSizes): {
  configurations: BedLayout[];
  common: Table | null;
  layouts: StandardLayout[];
} {
  return 'configurations' in sizes ? sizes : { configurations: [], common: sizes, layouts: [] };
}

/** « 1,80 m », « 1,75 à 1,90 m », « 430 L », in the language of the page. */
export function sizeText(
  cell: Pick<Cell, 'min' | 'max'>,
  locale: string,
  range: (from: string, to: string) => string,
): string {
  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const [from, to] = [format.format(cell.min), format.format(cell.max)];
  return `${from === to ? from : range(from, to)} m`;
}

/** The sizes of the table, in their order. The volume of the boot, still sent, says nothing of the bed. */
const ORDER = ['bedLength', 'bedLengthFront', 'footWidth', 'headWidth', 'headroom'] as const;
type ShownSize = (typeof ORDER)[number];

/** A value of a size, and what it holds for: its setup, its version. */
export type SizeValue = { cell: Cell; of: string };
export type SizeLine = { size: ShownSize; values: SizeValue[] };

/**
 * DEC-419, DEC-429: the table of a car without any bed to show, a line per size that was measured. The sizes of a car with
 * one, recommended or not, are in the drawers of its beds, and it has no table.
 */
export function sizeLines(
  sizes: VehicleSizes,
  { text, car }: { text: Text; car: string },
): SizeLine[] {
  const { layouts, configurations, common } = blocksOf(sizes);
  if (layouts.some(layout => isFitting(layout) || reasonOf(layout))) return [];
  const tables = [
    ...(common ? [{ table: common, setup: '' }] : []),
    ...configurations.map(table => ({ table, setup: setupName(table, text) })),
  ];
  return ORDER.map(size => ({
    size,
    values: tables.flatMap(({ table, setup }) => valuesOf(size, table, { setup, car })),
  })).filter(({ values }) => values.length > 0);
}

function valuesOf(
  size: ShownSize,
  { rows, versions }: Table,
  { setup, car }: { setup: string; car: string },
): SizeValue[] {
  const cells = rows.find(row => row.size === size)?.cells ?? [];
  return cells
    .map((cell, column) => {
      const version = versions[column] ?? (versions.length > 1 ? car : '');
      return { cell, of: [setup, version].filter(Boolean).join(', ') };
    })
    .filter((value): value is SizeValue => value.cell !== null);
}

/** The names of the sources of the sizes shown, once each, under the table. */
export function sourcesOf(lines: SizeLine[]): string[] {
  const values = lines.flatMap(line => line.values);
  return [...new Set(values.flatMap(({ cell }) => cell.sources))];
}

/** Under a size: its version, and why its setup is not to be copied. */
export function cellNotes(cell: Cell, text: Text): string {
  return [cell.version, cell.isCaution ? text.caution : null].filter(Boolean).join(', ');
}

/** « Banquette rabattue », « Kit du constructeur (Pack Sleep) ». */
export function setupName({ setup, name }: BedLayout, text: Text): string {
  return name ? `${text.setups[setup]} (${name})` : text.setups[setup];
}

/** « Sources : ADAC, km77 ». */
export function sourcesText(names: string[], { sourcesLabel }: Text): string {
  return `${sourcesLabel(names.length)}${names.join(', ')}`;
}
