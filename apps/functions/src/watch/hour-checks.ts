/**
 * The checks of an hour (WATCH-04): pure functions, from the requests to the anomalies. The service failures that need
 * an answer at once are alerts of Cloud Monitoring (DEC-406), not checks.
 */
import type { WatchAnomaly, WatchHour, WatchSeverity } from '@mva/shared';
import {
  crawlerOf,
  isFailure,
  isPageRead,
  isProbe,
  isTool,
  type LoggedRequest,
} from './requests.js';
import { groupBy, highest, percentile } from './statistics.js';
import { isQuestion, latenciesOf, share } from './summarize.js';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const MEGABYTE = 1024 * 1024;

export type Period = { from: Date; to: Date };

/** The anomaly of a value over its threshold, or none. The threshold itself is still normal. */
export function above(
  period: Period,
  check: string,
  severity: WatchSeverity,
  value: number | null,
  threshold: number,
  advice: string,
  subject: string | null = null,
): WatchAnomaly[] {
  if (value === null || value <= threshold) return [];
  const from = period.from.toISOString();
  return [
    { check, severity, subject, value, threshold, from, to: period.to.toISOString(), advice },
  ];
}

/** The most requests of a group in one window of this length. */
function peak(requests: LoggedRequest[], windowMs: number): number {
  const windows = groupBy(requests, request => String(Math.floor(request.at / windowMs)));
  return highest([...windows.values()].map(group => group.length));
}

/** The slowest window of ten minutes, among those with enough requests to say. */
function slowestTenMinutes(requests: LoggedRequest[]): number | null {
  const windows = groupBy(requests, request => String(Math.floor(request.at / (10 * MINUTE_MS))));
  const times = [...windows.values()].flatMap(
    group => percentile(latenciesOf(group), 0.95, 20) ?? [],
  );
  return times.length > 0 ? Math.max(...times) : null;
}

export function checkHour(
  period: Period,
  requests: LoggedRequest[],
  functions: LoggedRequest[],
): WatchAnomaly[] {
  const reads = requests.filter(isPageRead);
  const readerReads = reads.filter(request => crawlerOf(request.agent) === null);
  const site = functions.filter(request => request.service === 'site');
  const chatTimes = latenciesOf(site.filter(request => isQuestion(request)));
  const adminFailures = functions.filter(
    request => request.service === 'admin' && isFailure(request),
  );
  return [
    ...above(
      period,
      'requests-cut',
      'A',
      peak(
        requests.filter(request => request.status === null),
        10 * MINUTE_MS,
      ),
      30,
      'Requests without an answer in ten minutes: look at the instances and at the crawlers of that hour.',
    ),
    ...above(
      period,
      'slow-pages-p95-ms',
      'A',
      slowestTenMinutes(readerReads),
      3000,
      'The readers wait: look for a crawler, a publication, or a deployment at that time.',
    ),
    ...above(
      period,
      'slow-pages-p99-ms',
      'B',
      percentile(latenciesOf(readerReads), 0.99, 50),
      8000,
      'A few pages are very slow: find them in the log of the CDN.',
    ),
    ...above(
      period,
      'slow-site-function-p95-ms',
      'B',
      slowestTenMinutes(site.filter(request => !isQuestion(request))),
      2000,
      'The function site is slow: look at its instances.',
    ),
    ...above(
      period,
      'slow-chat-p95-ms',
      'B',
      percentile(chatTimes, 0.95, 3),
      15_000,
      'The answers of the chat are late: look at the model and at its quota.',
    ),
    ...above(
      period,
      'admin-errors',
      'B',
      adminFailures.length,
      0,
      'The function admin failed: read its log before publishing again.',
    ),
    ...checkCrawlers(period, requests),
    ...above(
      period,
      'tools',
      'B',
      requests.filter(request => isTool(request.agent)).length,
      200,
      'Scripts without a name read the site: see what they ask for.',
    ),
    ...above(
      period,
      'big-request-bytes',
      'B',
      highest(requests.map(request => request.requestBytes)),
      MEGABYTE,
      'Someone sent a very big request to the site.',
    ),
    ...above(
      period,
      'probe-answered',
      'A',
      requests.filter(request => isProbe(request.path) && request.status === 200).length,
      0,
      'A probe for a flaw got an answer: check at once what that address gives.',
      requests.find(request => isProbe(request.path) && request.status === 200)?.path ?? null,
    ),
  ];
}

function checkCrawlers(period: Period, requests: LoggedRequest[]): WatchAnomaly[] {
  const crawlers = groupBy(requests, request => crawlerOf(request.agent));
  const browserReads = requests.filter(
    request => crawlerOf(request.agent) === null && isPageRead(request),
  );
  const burstOfAnAddress = highest(
    [...groupBy(browserReads, request => request.address).values()].map(group =>
      peak(group, MINUTE_MS),
    ),
  );
  const googlebot = crawlers.get('Googlebot') ?? [];
  const failures = googlebot.filter(isFailure).length;
  return [
    ...[...crawlers].flatMap(([name, group]) => [
      ...above(
        period,
        'crawler-pages-per-minute',
        'A',
        peak(group.filter(isPageRead), MINUTE_MS),
        100,
        'This crawler reads too fast: see whether the readers waited at that time.',
        name,
      ),
      ...above(
        period,
        'robots-txt-per-minute',
        'C',
        peak(
          group.filter(request => request.path === '/robots.txt'),
          MINUTE_MS,
        ),
        300,
        'This crawler asks for robots.txt in bursts.',
        name,
      ),
    ]),
    // The address stays in the log: the anomaly only says that there was one.
    ...above(
      period,
      'address-pages-per-minute',
      'A',
      burstOfAnAddress,
      60,
      'An address with the agent of a browser reads like a crawler: find it in the log of the CDN.',
    ),
    ...above(
      period,
      'googlebot-errors-share',
      'A',
      failures >= 2 ? share(failures, googlebot.length) : null,
      0.01,
      'Googlebot gets errors, which lowers how much it reads.',
    ),
  ];
}

/** The search crawlers that stopped coming, from the hours kept, the oldest first. One never seen is no anomaly. */
export function checkAbsentCrawlers(now: Date, hours: WatchHour[]): WatchAnomaly[] {
  const expected = [
    { name: 'Googlebot', hours: 12, severity: 'A' },
    { name: 'bingbot', hours: 72, severity: 'B' },
    { name: 'OAI-SearchBot', hours: 72, severity: 'B' },
  ] as const;
  return expected.flatMap(crawler => {
    const last = hours.findLast(hour => (hour.crawlers[crawler.name] ?? 0) > 0);
    if (!last) return [];
    const from = new Date(Date.parse(last.from) + HOUR_MS);
    return above(
      { from, to: now },
      'crawler-absent-hours',
      crawler.severity,
      Math.floor((now.getTime() - from.getTime()) / HOUR_MS),
      crawler.hours,
      'This crawler no longer reads the site: check robots.txt, the errors, and its console.',
      crawler.name,
    );
  });
}
