/**
 * The language of the request on the server (TRANS-08): the proxy sets it in a header from the first segment of the
 * path, and the layout, the pages, and the Server Actions read it here.
 */
import 'server-only';
import { isForeignLanguage, type Language } from '@mva/shared';
import { headers } from 'next/headers';
import { LANGUAGE_HEADER } from '@/languages/languages';
import { messagesOf } from './all';
import type { Messages } from './fr';

export async function requestLanguage(): Promise<Language> {
  const requestHeaders = await headers();
  const value = requestHeaders.get(LANGUAGE_HEADER) ?? undefined;
  return isForeignLanguage(value) ? value : 'fr';
}

export async function requestMessages(): Promise<Messages> {
  return messagesOf(await requestLanguage());
}
