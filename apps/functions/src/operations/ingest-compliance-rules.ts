/**
 * The command ingest-compliance-rules: replaces the whole set of compliance rules of the chat (CONF-01, CONF-02,
 * MCPA-16).
 */
import {
  ingestComplianceRulesInput,
  ERROR_CODES,
  ProblemError,
  type IngestComplianceRulesAnswer,
  type IngestComplianceRulesInput,
  type Violation,
} from '@mva/shared';
import { replaceComplianceRules } from '../firestore/compliance-rules.js';
import { appendEvent } from '../firestore/events.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = ingestComplianceRulesInput;

export async function execute(
  input: IngestComplianceRulesInput,
  caller: Caller,
): Promise<IngestComplianceRulesAnswer> {
  // CONF-01: a code is unique in the set.
  const violations: Violation[] = input.rules
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule, index }) => input.rules.findIndex(other => other.code === rule.code) !== index)
    .map(({ rule, index }) => ({
      path: `rules.${index}`,
      message: `Rule ${rule.code} is sent twice.`,
    }));
  if (violations.length > 0) throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
  await replaceComplianceRules(input.fingerprint, input.rules);
  await appendEvent({
    type: 'ComplianceRulesIngestedEvent',
    actor: caller.actor,
    origin: null,
    payload: {
      fingerprint: input.fingerprint,
      codes: input.rules.map(rule => rule.code),
    },
  });
  return { fingerprint: input.fingerprint, count: input.rules.length };
}
