/**
 * Calls one operation of the function `site` (BFF-02): a `POST` with a JSON body, an identity token of the service
 * account of App Hosting, and the headers of SITE-11. Each answer is validated with its schema (BFF-03).
 */
import 'server-only';
import { GoogleAuth, type IdTokenClient } from 'google-auth-library';
import type { z } from 'zod';
import { ERROR_CODES, type ContentLanguage } from '@mva/shared';
import { readSettings } from '@/settings/settings';
import { parseAnswer } from './parse-answer';

/** How long a read of the articles stays in the cache of Next.js (PAGE-02). */
const ARTICLES_CACHE_SECONDS = 60;

/** Who asks: the session cookie of a reader and the address of a visitor (SITE-11). */
export type Caller = {
  readerSession: string | null;
  visitorAddress: string | null;
};

/**
 * DEC-303: the field `language` of a read of the whole site, for a full language only: French is the default of the
 * function, and a French read keeps its body and its cache.
 */
export function inLanguage(language: ContentLanguage): { language?: ContentLanguage } {
  return language === 'fr' ? {} : { language };
}

/** The refusal of an operation, read from its RFC 9457 problem. */
export type Refusal = {
  code: string;
  resetAt: string | null;
  signedInQuota: number | null;
};

export type Outcome<T> = { ok: true; value: T } | { ok: false; refusal: Refusal };

/**
 * DEC-386: one client per function, which keeps its identity token until it expires. The token is part of the key of the
 * cache of Next.js: a client for each call asked for a token each time, and the cache never answered.
 */
const clients = new Map<string, IdTokenClient>();

async function clientOf(functionUrl: string): Promise<IdTokenClient> {
  const known = clients.get(functionUrl);
  if (known) return known;
  const client = await new GoogleAuth().getIdTokenClient(functionUrl);
  clients.set(functionUrl, client);
  return client;
}

// A local function (http) needs no token; the function of an environment (https) accepts only this identity.
export async function authorizationOf(functionUrl: string): Promise<Record<string, string>> {
  if (!functionUrl.startsWith('https://')) return {};
  const client = await clientOf(functionUrl);
  const headers = await client.getRequestHeaders(functionUrl);
  return { Authorization: headers.get('Authorization') ?? '' };
}

async function post(
  path: string,
  body: object,
  caller: Caller | null,
  isCached: boolean,
): Promise<Response> {
  const { siteFunctionUrl } = readSettings();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(await authorizationOf(siteFunctionUrl)),
  };
  if (caller?.readerSession) headers['X-Reader-Session'] = caller.readerSession;
  if (caller?.visitorAddress) headers['X-Visitor-Address'] = caller.visitorAddress;
  const cache = isCached
    ? { cache: 'force-cache' as const, next: { revalidate: ARTICLES_CACHE_SECONDS } }
    : { cache: 'no-store' as const };
  return fetch(`${siteFunctionUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    ...cache,
  });
}

/**
 * Reads articles, shared by every visitor and cached 60 seconds. Answers null for a `404`, throws for another error.
 */
export async function readArticles<T>(
  path: string,
  body: object,
  schema: z.ZodType<T>,
): Promise<T | null> {
  const response = await post(path, body, null, true);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The function site answered ${response.status} to ${path}.`);
  return parseAnswer(schema, await response.json());
}

/**
 * Sends an operation for a reader, never cached. A refusal of the function (4xx, 503) is an outcome, not an error.
 */
export async function callForReader<T>(
  path: string,
  body: object,
  caller: Caller,
  schema: z.ZodType<T>,
): Promise<Outcome<T>> {
  const response = await post(path, body, caller, false);
  if (response.ok) return { ok: true, value: parseAnswer(schema, await response.json()) };
  const refusal = refusalOf(await problemOf(response), response.status);
  // CONF-08: an answer refused for personal data is a server error that the reader sees as its one fixed message.
  if (
    response.status >= 500 &&
    response.status !== 503 &&
    refusal.code !== ERROR_CODES.CONVERSATION_ANSWER_REFUSED.code
  ) {
    throw new Error(`The function site answered ${response.status} to ${path}.`);
  }
  return { ok: false, refusal };
}

/** Names the body-less `401` or `403` of an operation by the code that it means for that operation (API-41). */
export function withRefusalCodes<T>(
  outcome: Outcome<T>,
  codes: Record<string, string>,
): Outcome<T> {
  if (outcome.ok) return outcome;
  const code = codes[outcome.refusal.code] ?? outcome.refusal.code;
  return { ok: false, refusal: { ...outcome.refusal, code } };
}

async function problemOf(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

// API-41: a 401 or a 403 has no body, so its code is the one of its status; the caller knows what it means.
const CODE_OF_STATUS: Record<number, string> = { 401: 'UNAUTHORIZED', 403: 'FORBIDDEN' };

function refusalOf(problem: unknown, status: number): Refusal {
  const body = (problem ?? {}) as { code?: unknown; parameters?: Record<string, unknown> };
  const parameters = body.parameters ?? {};
  return {
    code: typeof body.code === 'string' ? body.code : (CODE_OF_STATUS[status] ?? 'INTERNAL_ERROR'),
    resetAt: typeof parameters['resetAt'] === 'string' ? parameters['resetAt'] : null,
    signedInQuota:
      typeof parameters['signedInQuota'] === 'number' ? parameters['signedInQuota'] : null,
  };
}
