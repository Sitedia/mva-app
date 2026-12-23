/**
 * CHAT-38, DEC-388: what an answer leans on outside the site: the sources of the entities that it used and the page of a
 * testimony, copied from the corpus; no model writes nor chooses them, and a page of the site is never a source.
 */
import type { Retrieval } from './retrieve-knowledge.js';

const MAX_EXTERNAL_SOURCES = 8;

export function externalSourcesOf(
  { knowledge, anchorSources }: Pick<Retrieval, 'knowledge' | 'anchorSources'>,
  usedCodes: ReadonlySet<string>,
): string[] {
  const lists = knowledge.anchorNodes.flatMap((node, index) => {
    const { sources = [], url = null } = anchorSources[index] ?? {};
    if (!usedCodes.has(node.code)) return [];
    return [url ? [`${node.name} : ${url}`, ...sources] : sources];
  });
  // One source of each entity in turn, so that the first one doesn't take all the room.
  const longest = Math.max(0, ...lists.map(list => list.length));
  const inTurn = Array.from({ length: longest }, (_, rank) =>
    lists.flatMap(list => list.slice(rank, rank + 1)),
  ).flat();
  return [...new Set(inTurn)].slice(0, MAX_EXTERNAL_SOURCES);
}
