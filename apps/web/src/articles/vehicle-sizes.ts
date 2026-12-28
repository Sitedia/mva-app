/**
 * DEC-373, DEC-387, DEC-389, DEC-416: what the blocks of the sizes of a vehicle sheet show, from its measures only: a size that the corpus
 * doesn't know has no line. Plain functions, without the DOM.
 */
import type { BedLayout, SizesTable, StandardLayout, VehicleSize, VehicleSizes } from '@mva/shared';
import type { Messages } from '@/messages/fr';
import { isFitting } from './shown-layouts';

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

/** The sizes of the table, in their order, the same on every sheet (DEC-419). */
const ORDER = [
  'bedLength',
  'bedLengthFront',
  'footWidth',
  'headWidth',
  'headroom',
  'bootVolume',
] as const satisfies VehicleSize[];

/** A value of a size, and what it holds for: its setup, its version. */
export type SizeValue = { cell: Cell; of: string };
export type SizeLine = { size: VehicleSize; values: SizeValue[] };

/**
 * DEC-419: the one table of a sheet, a line per size of the car. What belongs to a bed (its length, a width or a height
 * that changes from one bed to another) is in the drawer of that bed; a car without a bed that fits keeps every size.
 */
export function sizeLines(
  sizes: VehicleSizes,
  { text, car }: { text: Text; car: string },
): SizeLine[] {
  const { layouts, configurations, common } = blocksOf(sizes);
  const beds = layouts.filter(layout => isFitting(layout));
  const shared = common ? [{ table: common, setup: '' }] : [];
  const setups = configurations.map(table => ({ table, setup: setupName(table, text) }));
  const tables = beds.length > 0 ? shared : [...shared, ...setups];
  return ORDER.filter(size => !isOfOneBed(size, beds))
    .map(size => ({
      size,
      values: tables.flatMap(({ table, setup }) => valuesOf(size, table, { setup, car })),
    }))
    .filter(({ values }) => values.length > 0);
}

function isOfOneBed(size: VehicleSize, beds: StandardLayout[]): boolean {
  if (beds.length === 0) return false;
  if (size === 'bedLength' || size === 'bedLengthFront') return true;
  const checks = beds.flatMap(bed => bed.checks).filter(check => check.criterion === size);
  return new Set(checks.map(check => check.value)).size > 1;
}

function valuesOf(
  size: VehicleSize,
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

/** The names of the sources of every size of the sheet, once each, under the table. */
export function sourcesOf(sizes: VehicleSizes): string[] {
  const { configurations, common } = blocksOf(sizes);
  const tables = common ? [common, ...configurations] : configurations;
  const cells = tables.flatMap(table => table.rows).flatMap(row => row.cells);
  return [...new Set(cells.flatMap(cell => cell?.sources ?? []))];
}

/** Under a size: its version, and why its setup is not to be copied. */
export function cellNotes(cell: Cell, text: Text): string {
  return [cell.version, cell.isCaution ? text.caution : null].filter(Boolean).join(', ');
}

/** « Banquette rabattue », « Kit du constructeur (Pack Sleep) ». */
export function setupName({ setup, name }: BedLayout, text: Text): string {
  return name ? `${text.setups[setup]} (${name})` : text.setups[setup];
}
