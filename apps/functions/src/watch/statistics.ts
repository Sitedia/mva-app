/** The few calculations that the checks share. */
export function groupBy<Item>(
  items: Item[],
  keyOf: (item: Item) => string | null,
): Map<string, Item[]> {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const key = keyOf(item);
    if (key === null) continue;
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}

/** The value under which this share of the values falls, or null when there are too few to say. */
export function percentile(values: number[], share: number, atLeast: number): number | null {
  if (values.length < atLeast) return null;
  const sorted = values.toSorted((first, second) => first - second);
  return sorted[Math.ceil(sorted.length * share) - 1] ?? null;
}

export function median(values: number[]): number | null {
  return percentile(values, 0.5, 1);
}

export function countBy<Item>(
  items: Item[],
  keyOf: (item: Item) => string | null,
): Record<string, number> {
  return Object.fromEntries(
    [...groupBy(items, keyOf)]
      .map(([key, group]) => [key, group.length] as const)
      .toSorted((first, second) => second[1] - first[1]),
  );
}

/** The highest value, or 0. A loop: a day has too many values for the arguments of `Math.max`. */
export function highest(values: Iterable<number>): number {
  let found = 0;
  for (const value of values) found = Math.max(found, value);
  return found;
}

export function sum(values: Iterable<number>): number {
  let total = 0;
  for (const value of values) total += value;
  return total;
}
