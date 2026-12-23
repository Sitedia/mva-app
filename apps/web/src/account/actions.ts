'use server';
/**
 * The Server Actions of the accounts (ACC-03, ACC-05): turn the ID token of a sign-in into the cookie `__session`,
 * sign out, and delete the account. The web never decodes the cookie (ACC-04). The sign-in of the administrator marks
 * the device with the cookie `administrateur`, which keeps it out of the measure of the audience (ANA-06).
 */
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { readCaller, SESSION_COOKIE } from '@/backend/caller';
import { getReaderQuota } from '@/backend/conversation';
import { createSession, deleteSession, forgetReader } from '@/backend/readers';
import { PATHS } from '@/navigation/paths';

export type SessionResult = { ok: true } | { ok: false; code: string };

const ADMINISTRATOR_COOKIE = 'administrateur';
// Browsers cap the life of a cookie at 400 days.
const FOUR_HUNDRED_DAYS_SECONDS = 400 * 24 * 60 * 60;

export async function openSession(idToken: string): Promise<SessionResult> {
  if (typeof idToken !== 'string' || idToken.length === 0 || idToken.length > 4096) {
    return { ok: false, code: 'READER_SESSION_INVALID' };
  }
  const outcome = await createSession(idToken);
  if (!outcome.ok) return { ok: false, code: outcome.refusal.code };
  const store = await cookies();
  store.set(SESSION_COOKIE, outcome.value.sessionCookie, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    expires: new Date(outcome.value.expiresAt),
  });
  // Kept after the sign-out, so that the device stays out of the measure; not httpOnly, the browser reads it.
  if (outcome.value.isAdministrator) {
    store.set(ADMINISTRATOR_COOKIE, '1', {
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: FOUR_HUNDRED_DAYS_SECONDS,
    });
  }
  return { ok: true };
}

export async function signOut(): Promise<void> {
  await deleteSession(await readCaller());
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect(PATHS.home);
}

export type DeleteResult = { mismatch: boolean };

/** ACC-05: the account is deleted only when the reader writes its email address. */
export async function deleteAccount(
  _previous: DeleteResult,
  form: FormData,
): Promise<DeleteResult> {
  const caller = await readCaller();
  const quota = await getReaderQuota(caller);
  const email = quota.ok ? quota.value.account?.email : undefined;
  const typed = form.get('email');
  if (!email || typeof typed !== 'string' || typed.trim().toLowerCase() !== email.toLowerCase()) {
    return { mismatch: true };
  }
  await forgetReader(caller);
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect(PATHS.home);
}
