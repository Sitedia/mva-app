/**
 * The decisions of a question (FAC-04): each option judged against the situation of the reader (an advice against, a
 * proven limit under the level asked, a floor, a ceiling, another value of a property), the options kept ranked by
 * their advice, their proven level and the confidence of their provenance, and the one precision that would part the
 * options kept. The same decisions as `facet_model.py` of mva-documents, which the tests compare.
 */
import type { DecisionOption, DecisionSheet, FacetIndex, Precision, Situation } from '@mva/shared';
import { compareText, verdict } from './facet-path.js';
import { hasPhrase, normalize, valueChain } from './facet-words.js';

type Bound = [number, string];
type Need = { high: Bound; low: Bound };
type Needed = Record<string, Need>;
type Rubric = FacetIndex['rubrics'][string];
type Judgement = {
  out: boolean;
  why: Partial<DecisionOption> & { pour?: string };
  good: string[];
  gap: number | null;
  unproven: boolean;
};

const RANK = { haute: 0, moyenne: 1, basse: 2 } as const;

function allValues(situation: Situation): string[] {
  return Object.values(situation).flat();
}

function compareBound(left: Bound, right: Bound): number {
  return left[0] === right[0] ? compareText(left[1], right[1]) : left[0] - right[0];
}

function valueWords(index: FacetIndex, value: string): string[] {
  const facet = Object.values(index.facets).find(rule => Object.hasOwn(rule.values, value));
  const triggers = facet?.values[value]?.triggers ?? [];
  return [...triggers.map(trigger => normalize(trigger)), normalize(value.replaceAll('-', ' '))];
}

/** The confidence of a verdict on an option, from its provenance, for the situation. */
export function confidence(
  index: FacetIndex,
  code: string,
  values: string[],
): { trust: DecisionOption['confiance']; support: string } {
  const provenance = index.entities[code]?.provenance ?? { own: [], others: [], sources: false };
  const words = values.flatMap(value => valueWords(index, value));
  const isSaidIn = (text: string) => words.some(word => hasPhrase(text, word));
  const own = provenance.own;
  if (own.length > 0 && (words.length === 0 || own.some(text => isSaidIn(text))))
    return { trust: 'haute', support: "vécu de l'auteur" };
  if (words.length > 0 && provenance.others.filter(text => isSaidIn(text)).length >= 2)
    return { trust: 'moyenne', support: 'témoignages de voyageurs' };
  if (own.length > 0) return { trust: 'moyenne', support: "vécu de l'auteur, sur un autre point" };
  if (provenance.sources) return { trust: 'moyenne', support: 'source' };
  if (provenance.others.length >= 2)
    return { trust: 'moyenne', support: 'témoignages de voyageurs, sur un autre point' };
  return { trust: 'basse', support: 'aucun appui' };
}

/** For each grid: the highest level that the values of the situation ask, and the lowest, for the floor. */
export function required(index: FacetIndex, situation: Situation): Needed {
  const result: Needed = {};
  for (const [rubric, rule] of Object.entries(index.rubrics)) {
    const need = needOf(index, rule, situation[rule.facet ?? ''] ?? []);
    if (need) result[rubric] = need;
  }
  return result;
}

/** The highest and the lowest level that the values ask in one grid, or undefined when none asks a level. */
function needOf(index: FacetIndex, rule: Rubric, values: string[]): Need | undefined {
  let known: Need | undefined;
  for (const value of values) {
    const current = valueChain(index, value).find(item => Object.hasOwn(rule.required, item));
    if (current === undefined) continue;
    const bound: Bound = [rule.required[current]!, value];
    const base = known ?? { high: bound, low: bound };
    known = {
      high: compareBound(bound, base.high) > 0 ? bound : base.high,
      low: compareBound(bound, base.low) < 0 ? bound : base.low,
    };
  }
  return known;
}

function legend(index: FacetIndex, rubric: string, level: number): string {
  const items = index.rubrics[rubric]?.legend ?? [];
  const item = items[level];
  if (item === undefined) return String(level);
  const at = item.indexOf(' : ');
  return at === -1 ? item : item.slice(at + 3);
}

function propertyGate(index: FacetIndex, code: string, situation: Situation): Judgement | null {
  for (const [facet, values] of Object.entries(situation)) {
    const rule = index.facets[facet];
    const own = rule?.property ? (index.entities[code]?.properties?.[rule.property] ?? '') : '';
    if (
      !own ||
      Object.values(index.facets).every(item => !Object.hasOwn(item.values, own)) ||
      values.includes(own)
    )
      continue;
    const label = index.entities[own]?.name ?? own;
    const topic = rule!.label;
    const reason = `${topic[0]!.toUpperCase()}${topic.slice(1)} : ${label[0]!.toLowerCase()}${label.slice(1)}.`;
    return {
      out: true,
      why: { pour: values[0]!, raison: reason },
      good: [],
      gap: null,
      unproven: false,
    };
  }
  return null;
}

/** One option against the situation: left aside with its reason, or kept with its good advice and its level gap. */
export function judgeOption(
  index: FacetIndex,
  code: string,
  situation: Situation,
  needed: Needed,
  ceilings: string[],
): Judgement {
  for (const value of allValues(situation)) {
    const found = verdict(index, code, value);
    if (found.relation === 'DECONSEILLE_POUR')
      return {
        out: true,
        why: { pour: value, raison: found.reason ?? '' },
        good: [],
        gap: null,
        unproven: false,
      };
  }
  const gate = propertyGate(index, code, situation);
  if (gate) return gate;
  let gap: number | null = null;
  let isUnproven = false;
  for (const [rubric, need] of Object.entries(needed)) {
    const step = judgeRubric(index, code, rubric, need, ceilings);
    if (step.kind === 'left') return step.judgement;
    if (step.kind === 'unproven') isUnproven = true;
    else if (step.kind === 'gap') gap = gap === null ? step.gap : Math.max(gap, step.gap);
  }
  const good = allValues(situation).filter(
    value => verdict(index, code, value).relation === 'CONVIENT_A',
  );
  return { out: false, why: {}, good, gap, unproven: isUnproven };
}

function left(why: Judgement['why']): Judgement {
  return { out: true, why, good: [], gap: null, unproven: false };
}

type Step =
  | { kind: 'left'; judgement: Judgement }
  | { kind: 'unproven' }
  | { kind: 'gap'; gap: number }
  | { kind: 'none' };

const NONE: Step = { kind: 'none' };
const UNPROVEN: Step = { kind: 'unproven' };

function leftStep(why: Judgement['why']): Step {
  return { kind: 'left', judgement: left(why) };
}

/** Python's `str.replace`: every occurrence, the replacement taken literally. */
function replaceText(text: string, search: string, replacement: string): string {
  return text.split(search).join(replacement);
}

/** One option in one grid: left aside (limit, floor, ceiling), a level only reached, or its gap to the level asked. */
function judgeRubric(
  index: FacetIndex,
  code: string,
  rubric: string,
  { high, low }: Need,
  ceilings: string[],
): Step {
  const rule = index.rubrics[rubric]!;
  const own = index.entities[code]?.levels?.[rubric];
  if (rule.direction === 'down') {
    if (!own || own.level <= low[0]) return NONE;
    return own.kind === 'limite'
      ? leftStep({ pour: low[1], raison: own.proof, niveau: own.level, demande: low[0] })
      : UNPROVEN;
  }
  const floor = index.entities[code]?.floors?.[rubric];
  if (floor && low[0] < floor.level)
    return leftStep({ pour: low[1], raison: floor.proof, plancher: floor.level, demande: low[0] });
  if (!own) return NONE;
  if (own.level < high[0]) {
    return own.kind === 'limite'
      ? leftStep({ pour: high[1], raison: own.proof, niveau: own.level, demande: high[0] })
      : UNPROVEN;
  }
  if (ceilings.includes(rubric) && rule.ceilingGap && own.level - low[0] >= rule.ceilingGap) {
    const raison = replaceText(
      replaceText(rule.tooHigh, '{niveau}', legend(index, rubric, own.level)),
      '{demande}',
      legend(index, rubric, low[0]),
    );
    return leftStep({ pour: low[1], raison, niveau: own.level, demande: low[0], deduit: true });
  }
  return { kind: 'gap', gap: own.level - high[0] };
}

type Ranked = { key: [number, boolean, number, number]; item: DecisionOption };

function compareRanked(left: Ranked, right: Ranked): number {
  for (let position = 0; position < 4; position += 1) {
    const a = Number(left.key[position]);
    const b = Number(right.key[position]);
    if (a !== b) return a - b;
  }
  return 0;
}

function precisionOf(
  index: FacetIndex,
  criteria: string[],
  situation: Situation,
  remaining: string[],
  ceilings: string[],
): Precision | null {
  let ask: string | null = null;
  let best = 0;
  for (const facet of criteria) {
    const rule = index.facets[facet];
    if (!rule?.ask || Object.hasOwn(situation, facet)) continue;
    // A grid too sparsely filled parts nothing: it would leave aside the only options known.
    const rubrics = Object.entries(index.rubrics)
      .filter(([, item]) => item.facet === facet)
      .map(([name]) => name);
    const isSparse = rubrics.some(
      rubric =>
        2 * remaining.filter(option => index.entities[option]?.levels?.[rubric]).length <
        remaining.length,
    );
    if (isSparse) continue;
    const most = mostLeftAside(
      index,
      facet,
      Object.keys(rule.values),
      situation,
      remaining,
      ceilings,
    );
    if (most <= best) continue;
    ask = facet;
    best = most;
  }
  return ask ? { facette: ask, precision: index.facets[ask]!.label } : null;
}

/** The most options that one value of the facet leaves aside while keeping at least one; 0 when none parts them. */
function mostLeftAside(
  index: FacetIndex,
  facet: string,
  values: string[],
  situation: Situation,
  remaining: string[],
  ceilings: string[],
): number {
  let most = 0;
  for (const value of values) {
    const trial = { ...situation, [facet]: [value] };
    const needed = required(index, trial);
    const out = remaining.filter(
      option => judgeOption(index, option, trial, needed, ceilings).out,
    ).length;
    if (out > 0 && out < remaining.length) most = Math.max(most, out);
  }
  return most;
}

function decisionsOf(index: FacetIndex, anchors: string[]): string[] {
  const found: string[] = [];
  const decisions = Object.entries(index.entities).filter(([, entity]) => entity.decision);
  for (const code of anchors) {
    if (index.entities[code]?.decision) found.push(code);
    found.push(
      ...decisions
        .filter(([, entity]) => entity.decision!.options.includes(code))
        .map(([decision]) => decision)
        .toSorted(compareText),
    );
  }
  return [...new Set(found)].slice(0, 2);
}

/** FAC-04: the decisions that the question touches (an anchor that holds the decision, or one of its options). */
export function decide(
  index: FacetIndex,
  anchors: string[],
  situation: Situation,
): DecisionSheet[] {
  const needed = required(index, situation);
  const values = allValues(situation);
  return decisionsOf(index, anchors).map(code => {
    const decision = index.entities[code]!.decision!;
    const kept: Ranked[] = [];
    const dropped: DecisionOption[] = [];
    for (const option of decision.options) {
      if (!Object.hasOwn(index.entities, option)) continue;
      const judged = judgeOption(index, option, situation, needed, decision.ceilings);
      const { trust, support } = confidence(
        index,
        option,
        judged.out ? [judged.why.pour!] : values,
      );
      const item: DecisionOption = {
        code: option,
        nom: index.entities[option]!.name,
        confiance: trust,
        appui: support,
      };
      if (judged.out) {
        dropped.push({ ...item, ...judged.why });
        continue;
      }
      const levels = index.entities[option]!.levels ?? {};
      item.convient = judged.good;
      item.niveaux = Object.fromEntries(
        Object.entries(levels).map(([rubric, level]) => [rubric, level.level]),
      );
      if (judged.unproven) item.niveau_non_prouve = true;
      const asked = Object.keys(needed);
      if (asked.length > 0 && asked.every(rubric => !Object.hasOwn(levels, rubric)))
        item.niveau_inconnu = true;
      kept.push({
        key: [-judged.good.length, judged.unproven, judged.gap ?? 99, RANK[trust]],
        item,
      });
    }
    const retenues = kept.toSorted(compareRanked).map(row => row.item);
    const remaining = retenues.map(item => item.code);
    return {
      code,
      question: decision.question,
      criteres: decision.criteria,
      retenues,
      ecartees: dropped,
      a_demander: precisionOf(index, decision.criteria, situation, remaining, decision.ceilings),
    };
  });
}
