/**
 * The sheet of situation of one question (FAC-03): the situation of the reader, the solutions kept and left aside with
 * their reason and their path, the procedure when the question asks how to make something, the decisions, and the one
 * precision to ask. Computed from the index of the facets alone, without any model (RET-07): the same sheet as
 * `Facets.sheet` of `facet_model.py` in mva-documents, which the tests compare.
 */
import type {
  DroppedSolution,
  FacetIndex,
  KeptSolution,
  ProcedureMethod,
  ProcedurePiece,
  Situation,
  SituationSheet,
} from '@mva/shared';
import { decide } from './facet-decisions.js';
import { compareText, solutions, verdict } from './facet-path.js';
import { hasPhrase, normalize, readSituation } from './facet-words.js';

const MAKING_KINDS = ['materiaux', 'fixations', 'outils'] as const;

function nameOf(index: FacetIndex, code: string): string {
  return index.entities[code]?.name ?? code;
}

/** The methods that the question names, or that use a piece that it names, each piece with its reason. */
function procedure(index: FacetIndex, anchors: string[], situation: Situation): ProcedureMethod[] {
  const makers = Object.entries(index.entities).filter(([, entity]) => entity.making);
  const methods: string[] = [];
  for (const code of anchors) {
    if (index.entities[code]?.making) methods.push(code);
    const users = makers
      .filter(([, entity]) =>
        Object.values(entity.making!).some(pieces => pieces.some(piece => piece.code === code)),
      )
      .map(([method]) => method)
      .toSorted(compareText);
    methods.push(...users);
  }
  const values = Object.values(situation).flat();
  return [...new Set(methods)].map(code => {
    const entity = index.entities[code]!;
    const method: ProcedureMethod = {
      code,
      nom: entity.name,
      astuces: entity.tips ?? [],
      materiaux: [],
      fixations: [],
      outils: [],
    };
    for (const kind of MAKING_KINDS) {
      method[kind] = (entity.making?.[kind] ?? []).map(({ code: target, reason }) => {
        const piece: ProcedurePiece = { code: target, nom: nameOf(index, target), raison: reason };
        for (const value of values) {
          const found = verdict(index, target, value);
          if (found.relation !== 'DECONSEILLE_POUR') continue;
          piece.ecarte = { pour: value, raison: found.reason ?? '' };
          break;
        }
        return piece;
      });
    }
    return method;
  });
}

/** The one facet to ask: a value of it leaves aside at least one solution and keeps another; the most first. */
function decidingFacet(index: FacetIndex, codes: string[], situation: Situation): string | null {
  let best: string | null = null;
  let bestScore = 0;
  for (const [facet, rule] of Object.entries(index.facets)) {
    if (!rule.ask || Object.hasOwn(situation, facet)) continue;
    const score = facetScore(index, codes, Object.keys(rule.values));
    if (!(score > bestScore)) {
      continue;
    }

    best = facet;
    bestScore = score;
  }
  return best;
}

/** The most solutions that one value of the facet leaves aside while keeping another; 0 when none parts them. */
function facetScore(index: FacetIndex, codes: string[], values: string[]): number {
  let score = 0;
  for (const value of values) {
    const excluded = codes.filter(
      code => verdict(index, code, value).relation === 'DECONSEILLE_POUR',
    ).length;
    if (excluded > 0 && excluded < codes.length) score = Math.max(score, excluded);
  }
  return score;
}

/** FAC-03: the sheet; `extra` holds the values read by the model when the words read nothing (FAC-05). */
export function buildSheet(
  index: FacetIndex,
  question: string,
  anchors: string[],
  extra: Situation = {},
): SituationSheet {
  const { situation, fromPlace } = readSituation(index, question, anchors, extra);
  const kept: KeptSolution[] = [];
  const dropped: DroppedSolution[] = [];
  const found = solutions(index, anchors, fromPlace);
  const values = Object.values(situation).flat();
  for (const code of found) {
    const verdicts = new Map(values.map(value => [value, verdict(index, code, value)]));
    const bad = [...verdicts].find(([, item]) => item.relation === 'DECONSEILLE_POUR');
    if (bad) {
      const [value, item] = bad;
      dropped.push({
        code,
        nom: nameOf(index, code),
        pour: value,
        raison: item.reason ?? '',
        par: item.path.map(parent => nameOf(index, parent)),
      });
      continue;
    }
    const good = [...verdicts].filter(([, item]) => item.relation === 'CONVIENT_A');
    if (good.length === 0) continue;
    kept.push({
      code,
      nom: nameOf(index, code),
      convient: Object.fromEntries(good.map(([value, item]) => [value, item.reason ?? ''])),
      sans_avis: [...verdicts.keys()].filter(value => good.every(([other]) => other !== value)),
    });
  }
  kept.sort(
    (left, right) => Object.keys(right.convient).length - Object.keys(left.convient).length,
  );
  const text = normalize(question);
  const isAsksHow = index.procedureTriggers.some(word => hasPhrase(text, normalize(word)));
  const methods = isAsksHow ? procedure(index, anchors, situation) : [];
  const pieces = methods.flatMap(method =>
    MAKING_KINDS.flatMap(kind => method[kind].map(piece => piece.code)),
  );
  const ask = decidingFacet(
    index,
    [...new Set([...found, ...pieces])].toSorted(compareText),
    situation,
  );
  return {
    situation,
    lieu: fromPlace,
    retenus: kept,
    ecartes: dropped,
    procedure: methods,
    decisions: decide(index, anchors, situation),
    a_demander: ask ? [{ facette: ask, precision: index.facets[ask]!.label }] : [],
  };
}
