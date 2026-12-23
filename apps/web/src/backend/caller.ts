/**
 * The caller of a search or a question (SITE-11): the session cookie of a signed-in reader, and the address of the
 * visitor (SEC-40). Neither is ever logged.
 */
import 'server-only';
import { cookies, headers } from 'next/headers';
import type { Caller } from './call-site';
import { visitorAddressOf } from './visitor-address';

export const SESSION_COOKIE = '__session';

export async function readCaller(): Promise<Caller> {
  const store = await cookies();
  const requestHeaders = await headers();
  return {
    readerSession: store.get(SESSION_COOKIE)?.value ?? null,
    visitorAddress: visitorAddressOf(requestHeaders),
  };
}
