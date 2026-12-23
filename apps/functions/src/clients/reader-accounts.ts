/**
 * Firebase Authentication: the ID tokens, the session cookies, and the accounts of the readers.
 */
import { getAuth } from 'firebase-admin/auth';

export type ReaderAccount = {
  uid: string;
  email: string;
  emailVerified: boolean;
};

export type SignIn = ReaderAccount & {
  signedInAt: Date;
};

/** The sign-in of a valid ID token, or undefined. */
export async function verifyIdToken(idToken: string): Promise<SignIn | undefined> {
  try {
    const token = await getAuth().verifyIdToken(idToken, true);
    return {
      uid: token.uid,
      email: token.email ?? '',
      emailVerified: token.email_verified === true,
      signedInAt: new Date(token.auth_time * 1000),
    };
  } catch {
    return undefined;
  }
}

export async function createSessionCookie(
  idToken: string,
  expiresInMilliseconds: number,
): Promise<string> {
  return getAuth().createSessionCookie(idToken, { expiresIn: expiresInMilliseconds });
}

/** The account of a valid session cookie, checked with revocation, or undefined. */
export async function verifySessionCookie(
  sessionCookie: string,
): Promise<ReaderAccount | undefined> {
  try {
    const token = await getAuth().verifySessionCookie(sessionCookie, true);
    return {
      uid: token.uid,
      email: token.email ?? '',
      emailVerified: token.email_verified === true,
    };
  } catch {
    return undefined;
  }
}

/**
 * Whether the address of a session is verified now: a session cookie keeps the state of its sign-in. An account that
 * changed its address since then verified another one.
 */
export async function isEmailVerified({ uid, email }: ReaderAccount): Promise<boolean> {
  try {
    const user = await getAuth().getUser(uid);
    return user.emailVerified && user.email?.toLowerCase() === email.toLowerCase();
  } catch {
    return false;
  }
}

export async function revokeSessions(uid: string): Promise<void> {
  await getAuth().revokeRefreshTokens(uid);
}

export async function deleteAccount(uid: string): Promise<void> {
  await getAuth().deleteUser(uid);
}
