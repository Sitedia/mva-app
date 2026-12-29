/**
 * SEO-09 (DEC-353): the vehicle sheets of `/vehicules` grouped by brand, the brands in alphabetical order, the sheets of
 * a brand by model (DEC-430), and the sheets without a brand in a last group.
 */
import type { ArticleItem } from '@mva/shared';
import { slugOf } from './markdown/chapters';

export type VehicleGroup<Vehicle> = {
  /** The name of its section, read from its title (`dacia`), also in the address of its filter. */
  id: string;
  title: string;
  /** False for the last group, the sheets without a brand. */
  isBrand: boolean;
  vehicles: Vehicle[];
};

export function vehicleGroups<Vehicle extends { item: Pick<ArticleItem, 'title' | 'vehicle'> }>(
  vehicles: Vehicle[],
  locale: string,
  otherTitle: string,
): VehicleGroup<Vehicle>[] {
  const byBrand = new Map<string, Vehicle[]>();
  const others: Vehicle[] = [];
  const byModel = vehicles.toSorted((first, second) =>
    modelOf(first.item).localeCompare(modelOf(second.item), locale, { numeric: true }),
  );
  for (const vehicle of byModel) {
    const brand = vehicle.item.vehicle?.brand;
    if (!brand) {
      others.push(vehicle);
      continue;
    }
    byBrand.set(brand, [...(byBrand.get(brand) ?? []), vehicle]);
  }
  const groups = [...byBrand.keys()]
    .toSorted((first, second) => first.localeCompare(second, locale))
    .map(brand => groupOf(brand, true, byBrand.get(brand) ?? []));
  return others.length > 0 ? [...groups, groupOf(otherTitle, false, others)] : groups;
}

/**
 * DEC-430: the title from the brand on, « Dacia Duster 3 aménagé… »: the words before it (« Matelas pour », « Dormir dans
 * un ») change from one sheet to the next, and would break the alphabetical order of the models.
 */
function modelOf({ title, vehicle }: Pick<ArticleItem, 'title' | 'vehicle'>): string {
  const start = vehicle?.brand ? title.indexOf(vehicle.brand) : 0;
  return title.slice(Math.max(start, 0));
}

/** SEO-09, DEC-411: the group of the brand in the address (`?marque=dacia`), else every group. */
export function groupsOfBrand<Vehicle>(
  groups: VehicleGroup<Vehicle>[],
  brand: string | string[] | undefined,
): VehicleGroup<Vehicle>[] {
  const chosen = groups.filter(group => group.isBrand && group.id === brand);
  return chosen.length > 0 ? chosen : groups;
}

function groupOf<Vehicle>(
  title: string,
  isBrand: boolean,
  vehicles: Vehicle[],
): VehicleGroup<Vehicle> {
  // The measure of the audience reads the id of a section in 40 characters at most (ANA-03).
  return { id: slugOf(title).slice(0, 40), title, isBrand, vehicles };
}
