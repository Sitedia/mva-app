/**
 * The only reads of Cloud Logging: the requests received by the CDN of App Hosting, which keeps the true agent, and
 * those received by the functions on Cloud Run (WATCH-01).
 */
import { setTimeout as wait } from 'node:timers/promises';
import { applicationDefault } from 'firebase-admin/app';
import { settings } from '../settings.js';
import type { LoggedRequest } from '../watch/requests.js';

const ENTRIES_URL =
  'https://logging.googleapis.com/v2/entries:list?fields=nextPageToken,entries(timestamp,httpRequest,resource(labels))';
const TIMEOUT_MS = 60_000;
const ATTEMPTS = 6;
// Google allows 60 reads a minute.
const RETRY_DELAY_MS = 15_000;

type Entry = {
  timestamp: string;
  httpRequest?: {
    requestMethod?: string;
    requestUrl?: string;
    status?: number;
    latency?: string;
    requestSize?: string;
    responseSize?: string;
    cacheHit?: boolean;
    userAgent?: string;
    remoteIp?: string;
  };
  resource?: { labels?: { service_name?: string } };
};
type Page = { entries?: Entry[]; nextPageToken?: string };

export type LogName = 'firebaseapphosting.googleapis.com/requests' | 'run.googleapis.com/requests';

export async function readRequests(log: LogName, from: Date, to: Date): Promise<LoggedRequest[]> {
  const requests: LoggedRequest[] = [];
  const filter =
    `logName="projects/${settings.project}/logs/${encodeURIComponent(log)}"` +
    ` AND timestamp>="${from.toISOString()}" AND timestamp<"${to.toISOString()}"` +
    (log === 'run.googleapis.com/requests'
      ? ' AND resource.labels.service_name=("site" OR "admin")'
      : '');
  let pageToken: string | undefined;
  do {
    const page = await readPage(filter, pageToken);
    requests.push(...(page.entries ?? []).flatMap(entry => toRequest(entry)));
    pageToken = page.nextPageToken;
  } while (pageToken);
  return requests;
}

async function readPage(filter: string, pageToken: string | undefined): Promise<Page> {
  for (let attempt = 1; ; attempt += 1) {
    const { access_token: token } = await applicationDefault().getAccessToken();
    const answer = await fetch(ENTRIES_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resourceNames: [`projects/${settings.project}`],
        pageSize: 1000,
        orderBy: 'timestamp asc',
        filter,
        ...(pageToken && { pageToken }),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (answer.ok) return (await answer.json()) as Page;
    const canRetry = answer.status === 429 || answer.status >= 500;
    if (!canRetry || attempt === ATTEMPTS) {
      throw new Error(`Cloud Logging refused the read (${answer.status}).`);
    }
    await wait(RETRY_DELAY_MS);
  }
}

function toRequest(entry: Entry): LoggedRequest[] {
  const request = entry.httpRequest;
  if (!request?.requestUrl || !URL.canParse(request.requestUrl)) return [];
  const url = new URL(request.requestUrl);
  return [
    {
      at: Date.parse(entry.timestamp),
      method: request.requestMethod ?? '',
      path: url.pathname,
      isPrefetch: url.searchParams.has('_rsc'),
      status: request.status ?? null,
      latencyMs: request.latency ? Math.round(Number(request.latency.slice(0, -1)) * 1000) : null,
      requestBytes: Number(request.requestSize ?? 0),
      responseBytes: Number(request.responseSize ?? 0),
      isCacheHit: request.cacheHit === true,
      agent: request.userAgent ?? '',
      address: request.remoteIp ?? '',
      service: entry.resource?.labels?.service_name ?? null,
    },
  ];
}
