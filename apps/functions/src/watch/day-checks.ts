/** The checks of a day in France (WATCH-04), some against the median of the seven days before. */
import type { WatchAnomaly, WatchDay } from '@mva/shared';
import { above, type Period } from './hour-checks.js';
import {
  crawlerOf,
  isKnownCrawler,
  isPage,
  isPageRead,
  isProbe,
  type LoggedRequest,
} from './requests.js';
import { countBy, groupBy, highest, median } from './statistics.js';
import { bytesOf, DISGUISED_PAGE_READS, disguisedAddresses, share } from './summarize.js';

const KILOBYTE = 1024;
/** What a caller without compression receives: a page of the site weighs up to 690 KB for one. */
const HEAVY_PAGE = 800 * KILOBYTE;
const HEAVY_FILE = 2048 * KILOBYTE;
/** An anomaly by path would fill the list on a bad day: the first ones are enough to act. */
const LISTED = 5;
/** Under this many days, a median says nothing. */
const LEAST_DAYS = 3;
/** Chrome publishes about a version a month: this many behind, no update for more than two years. */
const OLD_VERSIONS = 30;

export function checkDay(
  period: Period,
  requests: LoggedRequest[],
  isGooglebotAddress: ((address: string) => boolean) | null,
): WatchAnomaly[] {
  const missing = requests.filter(request => request.status === 404 && !isProbe(request.path));
  const [slowest] = requests
    .filter(isPageRead)
    .toSorted((one, other) => (other.latencyMs ?? 0) - (one.latencyMs ?? 0));
  return [
    ...first(
      Object.entries(countBy(missing, request => request.path)).flatMap(([path, count]) =>
        above(
          period,
          'missing-page',
          'B',
          count,
          10,
          'This address is asked for and does not exist: redirect it when a page answers it.',
          path,
        ),
      ),
    ),
    ...above(
      period,
      'chat-conflicts',
      'B',
      requests.filter(request => request.method === 'POST' && request.status === 409).length,
      2,
      'Questions came from pages older than the site: check that they are asked again (CONV-13).',
    ),
    ...above(
      period,
      'slowest-page-ms',
      'B',
      slowest?.latencyMs ?? null,
      10_000,
      'The slowest page of the day.',
      slowest?.path ?? null,
    ),
    ...checkCrawlers(period, requests, isGooglebotAddress),
    ...checkBrowsers(period, requests),
    ...above(
      period,
      'probes',
      'C',
      requests.filter(request => isProbe(request.path)).length,
      200,
      'More probes for flaws than usual; none of them needs an answer.',
    ),
    ...checkSizes(period, requests),
  ];
}

function checkCrawlers(
  period: Period,
  requests: LoggedRequest[],
  isGooglebotAddress: ((address: string) => boolean) | null,
): WatchAnomaly[] {
  const crawlers = groupBy(requests, request => crawlerOf(request.agent));
  const fakes = isGooglebotAddress
    ? (crawlers.get('Googlebot') ?? []).filter(request => !isGooglebotAddress(request.address))
    : [];
  return [
    ...[...crawlers].flatMap(([name, group]) => [
      ...above(
        period,
        'crawler-requests',
        'B',
        group.length,
        5000,
        'This crawler asks for a lot: weigh what it brings against its load.',
        name,
      ),
      ...above(
        period,
        'crawler-same-error',
        'C',
        mostRefusedPath(group),
        100,
        'This crawler repeats the same refused address.',
        name,
      ),
      ...above(
        period,
        'crawler-unknown',
        'C',
        isKnownCrawler(name) ? null : group.length,
        200,
        'A crawler that the list of the watch does not know yet.',
        name,
      ),
    ]),
    ...above(
      period,
      'fake-googlebot',
      'B',
      fakes.length,
      20,
      'Requests with the name of Googlebot, from addresses that are not its own.',
    ),
  ];
}

/** How many times the crawler asked for the address that refused it most. */
function mostRefusedPath(requests: LoggedRequest[]): number {
  const refused = requests.filter(({ status }) => status !== null && status >= 400 && status < 500);
  return highest(Object.values(countBy(refused, request => request.path)));
}

function checkBrowsers(period: Period, requests: LoggedRequest[]): WatchAnomaly[] {
  const browserReads = requests.filter(
    request => crawlerOf(request.agent) === null && isPageRead(request),
  );
  const byAddress = [...groupBy(browserReads, request => request.address).values()];
  const networks = groupBy(byAddress, ([request]) => networkOf(request?.address ?? ''));
  const versions = browserReads.flatMap(request => chromeVersionOf(request.agent) ?? []);
  const usual = median(versions) ?? 0;
  return [
    ...above(
      period,
      'address-pages',
      'B',
      highest(byAddress.map(group => group.length)),
      DISGUISED_PAGE_READS,
      'An address with the agent of a browser reads more than a reader can.',
    ),
    ...above(
      period,
      'addresses-without-files',
      'B',
      disguisedAddresses(requests).size,
      1000,
      'Addresses read pages and none of their files: a crawler that hides behind many addresses.',
    ),
    ...above(
      period,
      'addresses-of-a-network',
      'C',
      highest([...networks.values()].map(group => group.length)),
      40,
      'Many addresses of the same network read the site: find it in the log of the CDN.',
    ),
    ...above(
      period,
      'old-browsers-share',
      'C',
      share(versions.filter(version => version < usual - OLD_VERSIONS).length, browserReads.length),
      0.2,
      'Many pages are read by browsers too old to be real.',
    ),
  ];
}

function checkSizes(period: Period, requests: LoggedRequest[]): WatchAnomaly[] {
  const total = bytesOf(requests);
  const served = groupBy(
    requests.filter(request => request.status === 200),
    request => request.path,
  );
  const sizes = [...served].map(([path, group]) => ({
    path,
    isPage: group.some(request => isPage(request)),
    biggest: highest(group.map(request => request.responseBytes)),
    bytes: bytesOf(group),
  }));
  return [
    ...first(
      sizes.flatMap(size =>
        above(
          period,
          size.isPage ? 'big-page-bytes' : 'big-file-bytes',
          'C',
          size.biggest,
          size.isPage ? HEAVY_PAGE : HEAVY_FILE,
          'Too heavy for a phone on the road.',
          size.path,
        ),
      ),
    ),
    ...first(
      sizes.flatMap(size =>
        above(
          period,
          'share-of-traffic',
          'C',
          size.isPage ? null : share(size.bytes, total),
          0.05,
          'This file alone weighs a lot in what the site serves.',
          size.path,
        ),
      ),
    ),
  ];
}

/** The day against the median of the days before it. */
export function compareDay(period: Period, day: WatchDay, previous: WatchDay[]): WatchAnomaly[] {
  if (previous.length < LEAST_DAYS) return [];
  const usualBytes = median(previous.map(other => other.bytes)) ?? 0;
  const usualCache = median(previous.map(other => other.cacheShare)) ?? 0;
  const reads = previous.map(other => new Map(other.pages.map(page => [page.path, page.count])));
  return [
    ...above(
      period,
      'bytes-served',
      'B',
      day.bytes,
      2 * usualBytes,
      'The site served twice its usual volume: see which files and which crawlers.',
    ),
    ...above(
      period,
      'cache-share-lost',
      'C',
      usualCache === 0 ? null : 1 - day.cacheShare / usualCache,
      1 / 3,
      'The CDN answers less often by itself: look at the deployments and at the headers.',
    ),
    ...first(
      day.pages.flatMap(({ path, count }) => {
        const usual = median(reads.map(other => other.get(path) ?? 0)) ?? 0;
        return above(
          period,
          'page-surge',
          'B',
          count,
          Math.max(99, 10 * usual),
          'This page is read far more than usual: a link, a search, or a crawler.',
          path,
        );
      }),
    ),
  ];
}

function first(anomalies: WatchAnomaly[]): WatchAnomaly[] {
  return anomalies.toSorted((one, other) => other.value - one.value).slice(0, LISTED);
}

function networkOf(address: string): string {
  return address.includes(':')
    ? address.split(':').slice(0, 3).join(':')
    : address.split('.').slice(0, 3).join('.');
}

function chromeVersionOf(agent: string): number | null {
  const version = /Chrome\/(\d+)/.exec(agent)?.[1];
  return version ? Number(version) : null;
}
