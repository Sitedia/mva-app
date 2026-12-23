/**
 * The comparison of a state that the corpus sends whole with the stored one, by the digest of each document: what it
 * adds, changes, and removes (TRAV-02, TESTI-02).
 */
import { createHash } from 'node:crypto';

export function digestOf(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export type Changes<Item> = {
  added: string[];
  changed: string[];
  removed: string[];
  written: Item[];
};

/** `stored`: the digest of each stored document, by key. */
export function compare<Item extends { contentDigest: string }>(
  sent: Item[],
  keyOf: (item: Item) => string,
  stored: Map<string, string>,
): Changes<Item> {
  const sentKeys = new Set(sent.map(item => keyOf(item)));
  const added = sent.filter(item => !stored.has(keyOf(item)));
  const changed = sent.filter(
    item => stored.has(keyOf(item)) && stored.get(keyOf(item)) !== item.contentDigest,
  );
  return {
    added: added.map(item => keyOf(item)),
    changed: changed.map(item => keyOf(item)),
    removed: [...stored.keys()].filter(key => !sentKeys.has(key)),
    written: [...added, ...changed],
  };
}

export function hasChanges(changes: Changes<unknown>): boolean {
  return changes.added.length + changes.changed.length + changes.removed.length > 0;
}

export function summaryOf(changes: Changes<unknown>): Omit<Changes<unknown>, 'written'> {
  return { added: changes.added, changed: changes.changed, removed: changes.removed };
}
