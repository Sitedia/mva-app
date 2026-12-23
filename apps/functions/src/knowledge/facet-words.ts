/**
 * The situation of the reader read in the words of the question (FAC-02): the triggers of the values of the facets,
 * the temperatures and the durations that it says, and the named places among the anchors. The same reading as
 * `Facets.situation` of `facet_model.py` in mva-documents, which the tests compare.
 */
import type { FacetIndex, Situation } from '@mva/shared';

// A word character as in Python 3 (`\w` matches every letter and digit, not only ASCII).
const WORD = String.raw`[\p{L}\p{N}_]`;
const NUMBER_WORDS: Record<string, number> = {
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  quinze: 15,
};
const DAYS_PER: Record<string, number> = { jour: 1, nuit: 1, semaine: 7, mois: 30 };
const NEGATIVE = new RegExp(
  String.raw`(?<!(?:${WORD}|-))[-−]\s?(\d{1,2})(?:[.,]\d)?\s?(?:°|degres?(?!${WORD}))?(?!(?:${WORD}|%))`,
  'gu',
);
const MINUS = new RegExp(String.raw`(?<!${WORD})moins\s(\d{1,2})\s?(?:°|degres?(?!${WORD}))`, 'gu');
const POSITIVE = new RegExp(
  String.raw`(?<!(?:${WORD}|[-−.,]))(\d{1,2})(?:[.,]\d)?\s?(?:°|degres?(?!${WORD}))`,
  'gu',
);
const DURATION = new RegExp(
  String.raw`(?<!${WORD})(\d{1,3}|${Object.keys(NUMBER_WORDS).join('|')})\s(jours?|nuits?|semaines?|mois)(?!${WORD})`,
  'gu',
);

/** Lower case, no accent, straight apostrophes, single spaces: the form where questions and words are compared. */
export function normalize(value: string): string {
  return value
    .toLowerCase()
    .replaceAll('’', "'")
    .normalize('NFKD')
    .replaceAll(/\p{M}/gu, '')
    .replaceAll(/\s+/gu, ' ')
    .trim();
}

/** The pattern of a normalized phrase: whole words, each in the singular or the plural. */
export function phrasePattern(phrase: string): RegExp {
  const words = phrase
    .split(' ')
    .map(word => `${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:s|x)?`);
  return new RegExp(`(?<!${WORD})${words.join(String.raw`\s`)}(?!${WORD})`, 'gu');
}

export function hasPhrase(text: string, phrase: string): boolean {
  return phrasePattern(phrase).test(text);
}

/** The name of an entity without its article (« Le parking de supermarché » → « parking de supermarché »). */
export function bareName(name: string): string {
  return normalize(name).replace(/^(le|la|les|l'|un|une|des)\s*/u, '');
}

/** The temperatures (°C) and the longest duration (in days) that a normalized question says. */
export function questionNumbers(text: string): { temperatures: number[]; days: number | null } {
  const temperatures = [...text.matchAll(NEGATIVE), ...text.matchAll(MINUS)].map(
    match => -Number(match[1]),
  );
  temperatures.push(
    ...[...text.replace(MINUS, ' ').matchAll(POSITIVE)].map(match => Number(match[1])),
  );
  const days: number[] = [];
  for (const [, number, unit] of text.matchAll(DURATION)) {
    const count = /^\d+$/u.test(number!) ? Number(number) : NUMBER_WORDS[number!]!;
    const name = unit === 'mois' ? unit : unit!.replace(/s$/u, '');
    // A single day or night does not say the length of a trip (« une nuit à -5 »).
    if ((name === 'jour' || name === 'nuit') && count < 2) continue;
    days.push(count * DAYS_PER[name]!);
  }
  return { temperatures, days: days.length > 0 ? Math.max(...days) : null };
}

type NumberRule = {
  temperatureMax?: number | undefined;
  temperatureMin?: number | undefined;
  daysMin?: number | undefined;
  daysMax?: number | undefined;
};

function doesMatchNumbers(rule: NumberRule, temperatures: number[], days: number | null): boolean {
  if (
    rule.temperatureMax !== undefined &&
    temperatures.length > 0 &&
    Math.min(...temperatures) <= rule.temperatureMax
  )
    return true;
  if (
    rule.temperatureMin !== undefined &&
    temperatures.length > 0 &&
    Math.max(...temperatures) >= rule.temperatureMin
  )
    return true;
  if (days !== null && rule.daysMin !== undefined && days >= rule.daysMin) return true;
  return days !== null && rule.daysMax !== undefined && days <= rule.daysMax;
}

/** The values of the facets and the values that each one makes more precise (`within`), most precise first. */
export function valueChain(index: FacetIndex, value: string): string[] {
  const chain = [value];
  for (;;) {
    const within = withinOf(index, chain.at(-1)!);
    if (!within || chain.includes(within)) return chain;
    chain.push(within);
  }
}

function withinOf(index: FacetIndex, value: string): string | undefined {
  for (const facet of Object.values(index.facets)) {
    const rule = facet.values[value];
    if (rule) return rule.within;
  }
  return undefined;
}

/** The values of a facet that a normalized question says, by its words or by its numbers, in their order. */
function saidValues(
  rule: FacetIndex['facets'][string],
  text: string,
  temperatures: number[],
  days: number | null,
): string[] {
  const said: string[] = [];
  for (const [value, valueRule] of Object.entries(rule.values)) {
    // The senses to exclude (« plage arrière » is not the beach) are removed before looking for the words.
    const isSaid = hasOneOf(text, valueRule.triggers ?? [], valueRule.exclude ?? []);
    if (isSaid || doesMatchNumbers(valueRule, temperatures, days)) said.push(value);
  }
  return said;
}

function withoutPhrases(text: string, phrases: string[]): string {
  let own = text;
  for (const phrase of phrases) own = own.replace(phrasePattern(normalize(phrase)), ' ');
  return own;
}

/** Whether a normalized text says one of these words, once the senses to exclude are removed. */
export function hasOneOf(text: string, words: string[], exclude: string[]): boolean {
  const own = withoutPhrases(text, exclude);
  return words.some(word => hasPhrase(own, normalize(word)));
}

export function facetOfValue(index: FacetIndex, value: string): string | undefined {
  return Object.keys(index.facets).find(name => Object.hasOwn(index.facets[name]!.values, value));
}

/**
 * FAC-02: the situation read in the question, then in the places that it names among the anchors; and, for each facet
 * that a named place gave, that place. `extra` adds the values read by the model when the words read nothing (FAC-05).
 */
export function readSituation(
  index: FacetIndex,
  question: string,
  anchors: string[],
  extra: Situation = {},
): { situation: Situation; fromPlace: Record<string, string> } {
  const text = normalize(question);
  const { temperatures, days } = questionNumbers(text);
  const found: Situation = {};
  const add = (facet: string, value: string) => {
    found[facet] ??= [];
    if (!found[facet].includes(value)) found[facet].push(value);
  };
  for (const [facet, rule] of Object.entries(index.facets)) {
    for (const value of saidValues(rule, text, temperatures, days)) add(facet, value);
  }
  for (const [facet, values] of Object.entries(extra))
    for (const value of values) add(facet, value);
  const fromPlace: Record<string, string> = {};
  const addFromPlace = (code: string, values: string[]) => {
    for (const value of values) {
      const facet = facetOfValue(index, value);
      if (!facet || found[facet]?.includes(value)) continue;
      add(facet, value);
      fromPlace[facet] ??= code;
    }
  };
  for (const code of anchors) {
    const entity = index.entities[code];
    if (
      !entity?.situations?.length ||
      (entity.words ?? []).every(word => !(word && hasPhrase(text, word)))
    )
      continue;
    addFromPlace(code, entity.situations);
  }
  // A more precise value makes the value that it makes more precise useless (grand froid and hiver: grand froid).
  for (const [facet, values] of Object.entries(found)) {
    found[facet] = values.filter(value =>
      values.every(other => !valueChain(index, other).slice(1).includes(value)),
    );
  }
  return { situation: found, fromPlace };
}
