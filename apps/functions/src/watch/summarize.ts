/** The totals of an hour and of a day, without anything of a reader (WATCH-03). */
import type { WatchDay, WatchHour, WatchPath } from '@mva/shared';
import { crawlerOf, isFailure, isPage, isPageRead, type LoggedRequest } from './requests.js';
import { countBy, groupBy, percentile, sum } from './statistics.js';

const KEPT_PATHS = 300;
const LEAST_READS = 5;
const HEAVIEST_FILES = 20;
/** Past this many pages in a day, an address with the agent of a browser is no reader. */
export const DISGUISED_PAGE_READS = 200;

export function summarizeHour(
  from: Date,
  requests: LoggedRequest[],
  functions: LoggedRequest[],
): WatchHour {
  const reads = requests.filter(isPageRead);
  const readerTimes = latenciesOf(reads.filter(request => crawlerOf(request.agent) === null));
  const site = functions.filter(request => request.service === 'site');
  const chat = site.filter(request => isQuestion(request));
  return {
    from: from.toISOString(),
    requests: requests.length,
    pageReads: reads.length,
    errors: requests.filter(request => (request.status ?? 0) >= 500).length,
    cut: requests.filter(request => request.status === null).length,
    readerP95Ms: percentile(readerTimes, 0.95, 20),
    readerP99Ms: percentile(readerTimes, 0.99, 20),
    siteP95Ms: percentile(latenciesOf(site.filter(request => !isQuestion(request))), 0.95, 20),
    chatP95Ms: percentile(latenciesOf(chat), 0.95, 1),
    adminErrors: functions.filter(request => request.service === 'admin' && isFailure(request))
      .length,
    crawlers: countBy(reads, request => crawlerOf(request.agent)),
  };
}

export function summarizeDay(day: string, requests: LoggedRequest[]): WatchDay {
  const reads = requests.filter(isPageRead);
  const disguised = disguisedAddresses(requests);
  const browserReads = reads.filter(request => crawlerOf(request.agent) === null);
  const disguisedReads = browserReads.filter(request => disguised.has(request.address));
  const files = groupBy(requests, request => (isPage(request) ? null : request.path));
  const weights = [...files].map(([path, group]) => ({ path, count: bytesOf(group) }));
  return {
    day,
    requests: requests.length,
    bytes: bytesOf(requests),
    cacheShare: share(requests.filter(request => request.isCacheHit).length, requests.length),
    readerPageReads: browserReads.length - disguisedReads.length,
    crawlerPageReads: reads.length - browserReads.length,
    disguisedPageReads: disguisedReads.length,
    disguisedAddresses: disguised.size,
    crawlers: countBy(requests, request => crawlerOf(request.agent)),
    pages: heaviest(
      Object.entries(countBy(reads, request => request.path))
        .filter(([, count]) => count >= LEAST_READS)
        .map(([path, count]) => ({ path, count })),
      KEPT_PATHS,
    ),
    heaviestFiles: heaviest(weights, HEAVIEST_FILES),
  };
}

/**
 * The addresses with the agent of a browser that no browser would have: pages without a single file, or too many
 * pages. A browser asks for the scripts of the page at least.
 */
export function disguisedAddresses(requests: LoggedRequest[]): Set<string> {
  const browsers = groupBy(requests, request =>
    crawlerOf(request.agent) === null ? request.address : null,
  );
  const disguised = [...browsers].filter(([, group]) => {
    const pageReads = group.filter(isPageRead).length;
    return pageReads > DISGUISED_PAGE_READS || (pageReads > 0 && group.every(isPage));
  });
  return new Set(disguised.map(([address]) => address));
}

export function isQuestion(request: LoggedRequest): boolean {
  return request.path.endsWith('/ask-question');
}

export function latenciesOf(requests: LoggedRequest[]): number[] {
  return requests.flatMap(request => request.latencyMs ?? []);
}

export function bytesOf(requests: LoggedRequest[]): number {
  return sum(requests.map(request => request.responseBytes));
}

export function share(part: number, whole: number): number {
  return whole === 0 ? 0 : part / whole;
}

function heaviest(paths: WatchPath[], kept: number): WatchPath[] {
  return paths.toSorted((first, second) => second.count - first.count).slice(0, kept);
}
