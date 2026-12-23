/**
 * The compliance rules of the chat (CONF-01, CONF-02): one document `compliance/rules`, replaced as a whole by the
 * command `ingest-compliance-rules`, and read by the chat with a short cache.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { ComplianceRule } from '@mva/shared';

export type StoredComplianceRules = {
  fingerprint: string;
  rules: ComplianceRule[];
  ingestedAt: Date;
};

// CONF-02: a new set of rules reaches every instance of the function within this delay.
const CACHE_MILLISECONDS = 5 * 60_000;

let cache: { rules: StoredComplianceRules | null; readAt: number } | undefined;

function document() {
  return getFirestore().collection('compliance').doc('rules');
}

export async function replaceComplianceRules(
  fingerprint: string,
  rules: ComplianceRule[],
): Promise<void> {
  const stored: StoredComplianceRules = { fingerprint, rules, ingestedAt: new Date() };
  await document().set(stored);
  cache = { rules: stored, readAt: Date.now() };
}

/** The rules of the chat, or null when none was ingested yet. */
export async function readComplianceRules(now = Date.now()): Promise<StoredComplianceRules | null> {
  if (cache && now - cache.readAt < CACHE_MILLISECONDS) return cache.rules;
  const snapshot = await document().get();
  const data = snapshot.data();
  const rules = data
    ? {
        fingerprint: String(data['fingerprint']),
        rules: (data['rules'] ?? []) as ComplianceRule[],
        ingestedAt: (data['ingestedAt'] as { toDate?: () => Date }).toDate?.() ?? new Date(0),
      }
    : null;
  cache = { rules, readAt: now };
  return rules;
}

/** For the tests: the next read goes to Firestore. */
export function forgetComplianceRules(): void {
  cache = undefined;
}
