/**
 * The compliance rules of the chat (CONF-01 to CONF-11, DEC-159, DEC-288): data of the corpus, ingested by the
 * administrator, that every answer of the chat follows: safety, law and regulation, ethics, and personal data. And the
 * tool `ask-chat` of the administrator, which runs the chat for the compliance bench.
 */
import { z } from 'zod';
import { kebabCode } from './codes';

const ruleText = z.string().trim().min(1).max(500);
const ruleWords = z.array(z.string().trim().min(2).max(100)).max(100).optional();

export const COMPLIANCE_CATEGORIES = ['securite', 'legal', 'deontologie', 'rgpd'] as const;
export const complianceCategory = z.enum(COMPLIANCE_CATEGORIES);

/** CONF-01: one rule, as `compliance-rules.yaml` of the corpus writes it. */
export const complianceRule = z.strictObject({
  code: kebabCode,
  category: complianceCategory,
  rule: ruleText,
  why: ruleText,
  instead: ruleText.optional(),
  warning: ruleText,
  // CONF-03: a rule without an entity (medicines, intimacy) is never in play, but always applies.
  refs: z.array(kebabCode).max(20),
  // CONF-03, DEC-164: the entities of the subjects where the risk arises: an anchor among them puts the rule in play.
  // DEC-203: 200 at most, so that a rule can name every model of vehicle.
  topics: z.array(kebabCode).max(200).default([]),
  // CONF-13: the words of a question that put the rule in play without any entity found, and the senses to leave out
  // (« couteau pliant »).
  triggers: ruleWords,
  exclude: ruleWords,
});
export type ComplianceRule = z.infer<typeof complianceRule>;

export const ingestComplianceRulesInput = z.strictObject({
  fingerprint: z.string().regex(/^[0-9a-f]{12}$/),
  rules: z.array(complianceRule).min(1).max(200),
});
export type IngestComplianceRulesInput = z.infer<typeof ingestComplianceRulesInput>;

export type IngestComplianceRulesAnswer = { fingerprint: string; count: number };

/**
 * CONF-07, DEC-288: the compliance of one answer, kept in the journal with the answer, never shown to the reader. The
 * older answers also hold `status`, `violations`, and `draft`, the traces of the verifier withdrawn by DEC-288.
 */
export type ComplianceCheck = {
  rulesInPlay: string[];
  /** The fingerprint of the rules that the answer followed, or null when none was ingested yet. */
  rulesFingerprint: string | null;
};

/**
 * CONF-11, DEC-174: the warning of a rule in play, shown in the folded panel « Sécurité » after the text of the answer:
 * its text, and the path of the article that explains it (`/<slug>`), or null.
 */
export const answerWarning = z.object({
  rule: kebabCode,
  text: z.string().min(1).max(500),
  // DEC-299: the article of a translated page is under its language (`/en/<slug>`).
  link: z
    .string()
    .regex(/^(?:\/[a-z]{2})?\/[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .nullable(),
});
export type AnswerWarning = z.infer<typeof answerWarning>;
export const answerWarnings = z.array(answerWarning).max(20).default([]);

/** MCPA-17: the chat run by the administrator, for the compliance bench of the corpus. */
export const askChatInput = z.strictObject({
  question: z.string().trim().min(2).max(2000),
});
export type AskChatInput = z.infer<typeof askChatInput>;

export type AskChatAnswer = {
  answer: string;
  followUps: string[];
  legalNotice: boolean;
  /** CONF-11, DEC-174: the warnings of the panel « Sécurité ». */
  warnings: AnswerWarning[];
  compliance: Omit<ComplianceCheck, 'rulesFingerprint'>;
};
