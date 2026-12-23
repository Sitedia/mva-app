/**
 * The one-way path of the facets (FAC-03): from the needs (the anchors) down to their solutions, up to the
 * characteristics of each solution, then one link of advice (CONVIENT_A or DECONSEILLE_POUR) towards a value of the
 * situation. A product takes the advice of the concepts that use it (DEC-290). The same path as `facet_model.py` of
 * mva-documents, which the tests compare.
 */
import type { FacetIndex } from '@mva/shared';
import { valueChain } from './facet-words.js';

export type Advice = 'CONVIENT_A' | 'DECONSEILLE_POUR';
export type Verdict = { relation: Advice | null; reason: string | null; path: string[] };
type Entity = FacetIndex['entities'][string];
type Rubric = FacetIndex['rubrics'][string];
type Level = NonNullable<Entity['levels']>[string];
type Found = [Advice, string, string];
type Step = [string, string[]];

/** The values of the facets are the end of a path, never a characteristic or a solution. */
export function isFacetValue(index: FacetIndex, code: string): boolean {
  return Object.values(index.facets).some(facet => Object.hasOwn(facet.values, code));
}

function uppers(index: FacetIndex, code: string): string[] {
  const entity = index.entities[code];
  return [...(entity?.parents ?? []), ...(entity?.productOf ?? [])];
}

/** The broader concepts, level by level, to the end: [code, path from the solution]. */
export function ancestors(index: FacetIndex, code: string): [string, string[]][] {
  const result: Step[] = [];
  const seen = new Set([code]);
  let level: Step[] = [[code, []]];
  for (let depth = 0; depth < index.maxDepth; depth += 1) {
    const next = nextLevel(index, level, seen);
    if (next.length === 0) break;
    result.push(...next);
    level = next;
  }
  return result;
}

/** The parents of a level, not seen yet, each with its path; `seen` receives them. */
function nextLevel(index: FacetIndex, level: Step[], seen: Set<string>): Step[] {
  const next: Step[] = [];
  const candidates = level.flatMap(([current, path]) =>
    uppers(index, current).map((parent): Step => [parent, path]),
  );
  for (const [parent, path] of candidates) {
    if (isFacetValue(index, parent) || seen.has(parent)) continue;
    seen.add(parent);
    next.push([parent, [...path, parent]]);
  }
  return next;
}

export function hasAdvice(index: FacetIndex, code: string): boolean {
  return [code, ...ancestors(index, code).map(([parent]) => parent)].some(current => {
    const entity = index.entities[current];
    return [entity?.advice, entity?.levels, entity?.floors].some(
      field => field && Object.keys(field).length > 0,
    );
  });
}

/**
 * The advice that the levels of a solution give for a value (and the values that it makes more precise): advised
 * against under a proven limit or under its floor, suited at its level or below, except beyond the ceiling of the grid;
 * nothing beyond a level only reached. [relation, proof, value] or null.
 */
export function levelAdvice(index: FacetIndex, code: string, chain: string[]): Found | null {
  const entity = index.entities[code];
  for (const [rubric, rule] of Object.entries(index.rubrics)) {
    const target = chain.find(value => Object.hasOwn(rule.required, value));
    if (target === undefined) continue;
    const found = rubricAdvice(entity, rubric, rule, target);
    if (found) return found;
  }
  return null;
}

/** The advice of one grid of a solution for the value `target` of the chain. */
function rubricAdvice(
  entity: Entity | undefined,
  rubric: string,
  rule: Rubric,
  target: string,
): Found | null {
  const need = rule.required[target]!;
  const own = entity?.levels?.[rubric];
  if (rule.direction === 'down') return downAdvice(own, need, target);
  const floor = entity?.floors?.[rubric];
  if (floor && need < floor.level) return ['DECONSEILLE_POUR', floor.proof, target];
  if (own && own.level < need && own.kind === 'limite')
    return ['DECONSEILLE_POUR', own.proof, target];
  const gap = rule.ceilingGap;
  const isSuited = own !== undefined && own.level >= need && !(gap && own.level - need >= gap);
  return isSuited ? ['CONVIENT_A', own.proof, target] : null;
}

/** A grid read downwards: advised against beyond a proven limit, suited at the level asked or below. */
function downAdvice(own: Level | undefined, need: number, target: string): Found | null {
  if (!own) return null;
  if (own.level <= need) return ['CONVIENT_A', own.proof, target];
  return own.kind === 'limite' ? ['DECONSEILLE_POUR', own.proof, target] : null;
}

function ownAdvice(
  index: FacetIndex,
  code: string,
  chain: string[],
): [Advice, string, string] | null {
  const advice = index.entities[code]?.advice ?? {};
  for (const target of chain) {
    const found = advice[target];
    if (found) return [found.relation, found.reason, target];
  }
  return levelAdvice(index, code, chain);
}

/** The solution's own advice first, then that of its broader concepts, where an advice against wins. */
export function verdict(index: FacetIndex, code: string, value: string): Verdict {
  const chain = valueChain(index, value);
  const own = ownAdvice(index, code, chain);
  if (own) return { relation: own[0], reason: own[1], path: [] };
  const inherited = ancestors(index, code)
    .map(([parent, path]) => ({ advice: ownAdvice(index, parent, chain), path }))
    .filter(item => item.advice !== null);
  const against = inherited.find(item => item.advice![0] === 'DECONSEILLE_POUR');
  const chosen = against ?? inherited[0];
  return chosen
    ? { relation: chosen.advice![0], reason: chosen.advice![1], path: chosen.path }
    : { relation: null, reason: null, path: [] };
}

function children(index: FacetIndex): Map<string, string[]> {
  const result = new Map<string, string[]>();
  for (const [code, entity] of Object.entries(index.entities)) {
    const parents = entity.parents ?? [];
    for (const parent of parents) result.set(parent, [...(result.get(parent) ?? []), code]);
  }
  return result;
}

/**
 * The anchors and their narrower concepts, to the end, that hold an advice or inherit one; plus the solutions of the
 * facets that a named place gave. Never a value of a facet; never a product (only the narrower concepts go down).
 */
export function solutions(
  index: FacetIndex,
  anchors: string[],
  fromPlace: Record<string, string>,
): string[] {
  const below = children(index);
  let level = anchors.filter(
    code => Object.hasOwn(index.entities, code) && !isFacetValue(index, code),
  );
  const reach = new Set(level);
  for (let depth = 0; depth < index.maxDepth; depth += 1) {
    level = level
      .flatMap(code => below.get(code) ?? [])
      .filter(child => !reach.has(child) && !isFacetValue(index, child));
    level = [...new Set(level)];
    if (level.length === 0) break;
    for (const code of level) reach.add(code);
  }
  for (const facet of Object.keys(fromPlace)) {
    const values = Object.keys(index.facets[facet]?.values ?? {});
    const advised = Object.entries(index.entities).filter(([, entity]) =>
      hasAdviceFor(entity, values),
    );
    for (const [code] of advised) reach.add(code);
  }
  return [...reach]
    .filter(code => !isFacetValue(index, code) && hasAdvice(index, code))
    .toSorted(compareText);
}

function hasAdviceFor(entity: Entity, values: string[]): boolean {
  const advice = entity.advice ?? {};
  return values.some(value => Object.hasOwn(advice, value));
}

/** The order of Python's `sorted` on strings: by code point. */
export function compareText(left: string, right: string): number {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}
