/**
 * The compliance rules of the chat (CONF-01 to CONF-11, DEC-159, DEC-288): the rules in play for a question, the
 * section of the prompt that imposes them, and the deterministic checks of an answer: personal data, and the warnings
 * of the panel « Sécurité ». No model checks the answer since DEC-288.
 */
import { type ComplianceRule, type AnswerWarning, type RetrievedKnowledge } from '@mva/shared';
import { readMainArticleOfEntities } from '../firestore/articles.js';
import { hasPersonalData } from '../readers/has-personal-data.js';
import { normalize, hasOneOf } from './facet-words.js';
import { withoutTags } from './without-tags.js';

/** A rule in play, with the path of the article of its refs (DEC-144), for the link of its warning. */
export type RuleInPlay = ComplianceRule & { articlePath: string | null };

/**
 * CONF-03, DEC-164: a rule is in play when an anchor of the retrieval is one of its refs or of its topics, the
 * subjects where its risk arises, declared by the corpus (the board for a parcel shelf). Every rule applies to every
 * answer; a rule in play also makes its warning mandatory. CONF-13, DEC-344: the words of the question put a rule in
 * play too, for the subjects that the base doesn't hold (weapons, medicines). Without any of them, a rule never is.
 */
export function rulesInPlay(
  rules: ComplianceRule[],
  knowledge: RetrievedKnowledge,
  question: string,
): ComplianceRule[] {
  const codes = new Set(knowledge.anchorNodes.map(node => node.code));
  const text = normalize(question);
  return rules.filter(
    rule =>
      [...rule.refs, ...rule.topics].some(code => codes.has(code)) ||
      hasOneOf(text, rule.triggers ?? [], rule.exclude ?? []),
  );
}

/**
 * DEC-197: the safety rules in play in an article: those whose refs or topics hold one of its entities, the rule of the
 * chat (CONF-03) applied to the entities of the article instead of the anchors of a retrieval. The legal rules stay out:
 * the regulatory notice covers them.
 */
export function articleRulesInPlay(rules: ComplianceRule[], entities: string[]): ComplianceRule[] {
  const codes = new Set(entities);
  return rules.filter(
    rule =>
      rule.category === 'securite' && [...rule.refs, ...rule.topics].some(code => codes.has(code)),
  );
}

/**
 * DEC-197: the panel « Sécurité (n) » of an article, the warnings of its safety rules in play, each with the link to
 * the article that explains it; no link when that article is this one (DEC-158).
 */
export async function articleWarnings(
  rules: ComplianceRule[],
  entities: string[],
  article: string,
): Promise<AnswerWarning[]> {
  const inPlay = await withArticles(articleRulesInPlay(rules, entities));
  return ensureWarnings(inPlay).map(warning =>
    warning.link === `/${article}` ? { ...warning, link: null } : warning,
  );
}

/** CONF-04: the article of the refs of each rule in play, found by the entities of the articles (DEC-144). */
export async function withArticles(rules: ComplianceRule[]): Promise<RuleInPlay[]> {
  return Promise.all(
    rules.map(async rule => {
      const article = await readMainArticleOfEntities(rule.refs);
      return { ...rule, articlePath: article ? `/${article}` : null };
    }),
  );
}

/** CONF-04: the section of the prompt: every rule, then the rules in play and their warnings. */
export function complianceSection(rules: ComplianceRule[], inPlay: RuleInPlay[]): string {
  const section = {
    regles: rules.map(rule => ({
      code: rule.code,
      categorie: rule.category,
      regle: rule.rule,
      raison: rule.why,
      ...(rule.instead && { a_la_place: rule.instead }),
    })),
    en_jeu: inPlay.map(rule => ({
      code: rule.code,
      mise_en_garde: rule.warning,
      ...(rule.articlePath && { lien: rule.articlePath }),
    })),
  };
  return `<regles-de-conformite>\n${stripComplianceTags(JSON.stringify(section))}\n</regles-de-conformite>`;
}

export type Draft = { answer: string; followUps: string[]; legalNotice: boolean };

/**
 * CONF-08, DEC-288: the cause of a refused answer, kept for the administrator only, never told to the reader. Since
 * the verifier left (DEC-288), personal data is the only one.
 */
export type RefusalCause = 'personal-data';

export type CheckedAnswer =
  | (Draft & {
      /** CONF-11, DEC-174: the warnings of the panel « Sécurité », for every rule in play. */
      warnings: AnswerWarning[];
    })
  | { refused: RefusalCause };

/**
 * CONF-09, CONF-11, DEC-288: the deterministic checks of an answer, without any model: an answer or a follow-up
 * question that holds personal data is refused (CONF-08); otherwise the answer stays as the chat wrote it, with the
 * warnings of every rule in play for the panel « Sécurité ».
 */
export function checkAnswer(
  draft: Draft,
  inPlay: RuleInPlay[],
  otherTexts: string[] = [],
): CheckedAnswer {
  return hasPersonalDataInAnswer([draft.answer, ...draft.followUps, ...otherTexts].join('\n'))
    ? { refused: 'personal-data' }
    : { ...draft, warnings: ensureWarnings(inPlay) };
}

/**
 * CONF-11, DEC-174: the warnings of every rule in play, in their order, without a repeat. They go to the panel
 * « Sécurité » shown after the text, never into the text: the presence of a mandatory warning never depends on a model.
 */
export function ensureWarnings(inPlay: RuleInPlay[]): AnswerWarning[] {
  const seen = new Set<string>();
  return inPlay
    .filter(rule => {
      if (seen.has(rule.code)) return false;
      seen.add(rule.code);
      return true;
    })
    .map(rule => ({ rule: rule.code, text: rule.warning, link: rule.articlePath }));
}

// CONF-09: GPS coordinates, in decimal degrees or in degrees and minutes: the spot of a night is never given.
const COORDINATES = [
  /-?\d{1,2}[.,]\d{3,}\s*[,;/]\s*-?\d{1,3}[.,]\d{3,}/u,
  /\d{1,3}\s?°\s?\d{1,2}\s?['’′]/u,
];

/** CONF-09: an email, a phone number, a postal address, or GPS coordinates in an answer. */
export function hasPersonalDataInAnswer(text: string): boolean {
  return hasPersonalData(text) || COORDINATES.some(pattern => pattern.test(text));
}

// LLM-01: a text can't close the tags of the prompt and pass for instructions.
export function stripComplianceTags(text: string): string {
  return withoutTags(text, /<\/?\s*(?:question|contexte|reponse|base|regles-de-conformite)\s*>/gi);
}
