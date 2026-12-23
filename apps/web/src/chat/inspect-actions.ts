'use server';
/**
 * INSPECT-01, DEC-238: the Server Action of « Données brutes »: the raw knowledge of a question, read by the backend for
 * the session of the administrator only (it refuses every other caller); the question is validated before use.
 */
import { inspectKnowledgeInput } from '@mva/shared';
import { readCaller } from '@/backend/caller';
import { getReaderQuota, inspectKnowledge, type RawKnowledge } from '@/backend/conversation';
import { readSettings } from '@/settings/settings';

export type RawKnowledgeResult = { ok: true; raw: RawKnowledge } | { ok: false };

/**
 * DEC-241: the session of the reader is the one of an administrator: a signed-in account whose verified address is one
 * of `ADMINISTRATOR_EMAILS`; the cookie `administrateur` (ANA-06), kept after a sign-out, is no proof.
 */
export async function isAdministrator(): Promise<boolean> {
  try {
    const quota = await getReaderQuota(await readCaller());
    const account = quota.ok ? quota.value.account : null;
    return (
      account?.emailVerified === true &&
      readSettings().administratorEmails.includes(account.email.toLowerCase())
    );
  } catch {
    return false;
  }
}

export async function readRawKnowledge(question: string): Promise<RawKnowledgeResult> {
  const input = inspectKnowledgeInput.safeParse({ queryText: question });
  if (!input.success) return { ok: false };
  try {
    const outcome = await inspectKnowledge(input.data.queryText, await readCaller());
    return outcome.ok ? { ok: true, raw: outcome.value } : { ok: false };
  } catch {
    return { ok: false };
  }
}
