/**
 * The watch of the site (watch specification): the checks are pure functions, called with made-up requests; the
 * operations run on the emulator of Firestore, with the logs replaced.
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getFirestore } from 'firebase-admin/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WatchAnomaly, WatchDay, WatchHour } from '@mva/shared';
import { readRequests } from '../src/clients/cloud-logging.js';
import { readGooglebotAddresses } from '../src/clients/googlebot-addresses.js';
import * as watchDay from '../src/operations/watch-day.js';
import * as watchHour from '../src/operations/watch-hour.js';
import { checkDay, compareDay } from '../src/watch/day-checks.js';
import { checkAbsentCrawlers, checkHour } from '../src/watch/hour-checks.js';
import { crawlerOf, isPage, type LoggedRequest } from '../src/watch/requests.js';
import { percentile } from '../src/watch/statistics.js';
import { summarizeDay, summarizeHour } from '../src/watch/summarize.js';
import { handleWatchRequest } from '../src/watch.js';
import { KEY_DIGESTS, READING_KEY } from './fixtures.js';
import { serve } from './http-server.js';

vi.mock('../src/clients/cloud-logging.js', () => ({ readRequests: vi.fn() }));
vi.mock('../src/clients/googlebot-addresses.js', () => ({ readGooglebotAddresses: vi.fn() }));

const FROM = new Date('2026-12-26T09:00:00.000Z');
const TO = new Date('2026-12-26T10:00:00.000Z');
const PERIOD = { from: FROM, to: TO };
const CHROME = 'Mozilla/5.0 (Windows NT 10.0) Chrome/143.0.0.0 Safari/537.36';
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const ADDRESS = '203.0.113.7';

function request(changes: Partial<LoggedRequest> = {}): LoggedRequest {
  return {
    at: FROM.getTime(),
    method: 'GET',
    path: '/guides-pratiques/choisir-matelas',
    isPrefetch: false,
    status: 200,
    latencyMs: 200,
    requestBytes: 300,
    responseBytes: 50_000,
    isCacheHit: false,
    agent: CHROME,
    address: ADDRESS,
    service: null,
    ...changes,
  };
}

function many(count: number, changes: Partial<LoggedRequest> = {}): LoggedRequest[] {
  return Array.from({ length: count }, () => request(changes));
}

/** One page by address, each with a file, as readers do. */
function readers(count: number, changes: Partial<LoggedRequest> = {}): LoggedRequest[] {
  return Array.from(
    { length: count },
    (_, index) => `198.51.${index % 250}.${index % 200}`,
  ).flatMap(address => [
    request({ address, ...changes }),
    request({ address, path: '/_next/static/a.js', responseBytes: 1000 }),
  ]);
}

function names(anomalies: WatchAnomaly[]): string[] {
  return [...new Set(anomalies.map(anomaly => anomaly.check))];
}

const hourOf = (requests: LoggedRequest[], functions: LoggedRequest[] = []) =>
  names(checkHour(PERIOD, requests, functions));
const dayOf = (requests: LoggedRequest[]) => names(checkDay(PERIOD, requests, () => true));

describe('watch: the requests', () => {
  it('names a crawler, and takes a browser for none', () => {
    expect(crawlerOf(GOOGLEBOT)).toBe('Googlebot');
    expect(crawlerOf('Mozilla/5.0 (compatible; NewThingBot/1.0; <b>)')).toBe('NewThingBot');
    expect(crawlerOf('some headless thing')).toBe('unnamed crawler');
    expect(crawlerOf('')).toBe('tool');
    expect(crawlerOf(CHROME)).toBeNull();
  });

  it('tells a page from a file, a measure, and a prefetch', () => {
    expect(isPage(request({ path: '/' }))).toBe(true);
    expect(isPage(request({ path: '/images/a' }))).toBe(false);
    expect(isPage(request({ path: '/sitemap.xml' }))).toBe(false);
    expect(isPage(request({ isPrefetch: true }))).toBe(false);
    expect(isPage(request({ method: 'POST' }))).toBe(false);
  });

  it('says no percentile with too few values', () => {
    expect(percentile([1, 2, 3], 0.95, 4)).toBeNull();
    expect(percentile([3, 1, 2], 0.5, 1)).toBe(2);
  });
});

describe('WATCH-04: the checks of an hour', () => {
  it('finds nothing in an ordinary hour, nor in an empty one', () => {
    expect(hourOf([...readers(60), ...many(20, { agent: GOOGLEBOT })])).toEqual([]);
    expect(hourOf([])).toEqual([]);
  });

  it.each<[string, LoggedRequest[], LoggedRequest[]]>([
    ['requests-cut', many(30, { status: null }), many(31, { status: null })],
    ['slow-pages-p95-ms', readers(20, { latencyMs: 3000 }), readers(20, { latencyMs: 3001 })],
    ['slow-pages-p99-ms', readers(50, { latencyMs: 8000 }), readers(50, { latencyMs: 8001 })],
    ['tools', many(200, { agent: 'curl/8' }), many(201, { agent: 'curl/8' })],
    ['big-request-bytes', many(1, { requestBytes: 1000 }), many(1, { requestBytes: 2_000_000 })],
    [
      'probe-answered',
      many(1, { path: '/.env', status: 404 }),
      many(1, { path: '/.env', status: 200 }),
    ],
    ['crawler-pages-per-minute', many(100, { agent: GOOGLEBOT }), many(101, { agent: GOOGLEBOT })],
    [
      'robots-txt-per-minute',
      many(300, { agent: GOOGLEBOT, path: '/robots.txt' }),
      many(301, { agent: GOOGLEBOT, path: '/robots.txt' }),
    ],
    ['address-pages-per-minute', many(60), many(61)],
    [
      'googlebot-errors-share',
      many(1, { agent: GOOGLEBOT, status: 503 }),
      many(2, { agent: GOOGLEBOT, status: 503 }),
    ],
  ])('%s: normal at its threshold, an anomaly over it', (check, normal, excessive) => {
    expect(hourOf(normal)).not.toContain(check);
    expect(hourOf(excessive)).toContain(check);
  });

  it('reads the functions: site, chat, and admin', () => {
    const site = { service: 'site', path: '/site/queries/get-article' };
    const chat = { service: 'site', path: '/site/commands/ask-question' };
    expect(hourOf([], many(20, { ...site, latencyMs: 2001 }))).toEqual([
      'slow-site-function-p95-ms',
    ]);
    expect(hourOf([], many(3, { ...chat, latencyMs: 15_001 }))).toEqual(['slow-chat-p95-ms']);
    expect(hourOf([], many(1, { service: 'admin', status: 500 }))).toEqual(['admin-errors']);
  });

  it('tells a search crawler that stopped coming, not one never seen', () => {
    const hour = (from: string, crawlers: Record<string, number>) =>
      ({ ...summarizeHour(new Date(from), [], []), crawlers }) satisfies WatchHour;
    const hours = [hour('2026-12-25T10:00:00.000Z', { Googlebot: 4 })];
    expect(checkAbsentCrawlers(new Date('2026-12-25T23:00:00.000Z'), hours)).toEqual([]);
    const [absent] = checkAbsentCrawlers(new Date('2026-12-26T00:00:00.000Z'), hours);
    expect(absent).toMatchObject({ subject: 'Googlebot', value: 13, severity: 'A' });
    expect(checkAbsentCrawlers(TO, [])).toEqual([]);
  });
});

describe('WATCH-04: the checks of a day', () => {
  it('finds nothing in an ordinary day, nor in an empty one', () => {
    expect(dayOf(readers(30, { responseBytes: 900 }).filter(isPage))).toEqual([]);
    expect(dayOf([])).toEqual([]);
  });

  it.each<[string, LoggedRequest[], LoggedRequest[]]>([
    ['missing-page', many(10, { status: 404 }), many(11, { status: 404 })],
    [
      'chat-conflicts',
      many(2, { method: 'POST', status: 409 }),
      many(3, { method: 'POST', status: 409 }),
    ],
    ['slowest-page-ms', many(1, { latencyMs: 10_000 }), many(1, { latencyMs: 10_001 })],
    ['crawler-requests', many(5000, { agent: 'GPTBot' }), many(5001, { agent: 'GPTBot' })],
    [
      'crawler-same-error',
      many(100, { agent: 'GPTBot', status: 403 }),
      many(101, { agent: 'GPTBot', status: 403 }),
    ],
    ['crawler-unknown', many(200, { agent: 'NewBot' }), many(201, { agent: 'NewBot' })],
    ['address-pages', many(200), many(201)],
    ['probes', many(200, { path: '/.env' }), many(201, { path: '/.env' })],
    ['big-page-bytes', many(1, { responseBytes: 819_200 }), many(1, { responseBytes: 819_201 })],
    [
      'big-file-bytes',
      many(1, { path: '/a.png', responseBytes: 2_097_152 }),
      many(1, { path: '/a.png', responseBytes: 2_097_153 }),
    ],
    [
      'share-of-traffic',
      [request({ path: '/a.png', responseBytes: 5 }), request({ responseBytes: 95 })],
      [request({ path: '/a.png', responseBytes: 6 }), request({ responseBytes: 94 })],
    ],
    [
      'addresses-without-files',
      Array.from({ length: 1000 }, (_, index) => request({ address: `a${index}` })),
      Array.from({ length: 1001 }, (_, index) => request({ address: `a${index}` })),
    ],
    [
      'addresses-of-a-network',
      Array.from({ length: 40 }, (_, index) => request({ address: `192.0.2.${index}` })),
      Array.from({ length: 41 }, (_, index) => request({ address: `2001:db8:1::${index}` })),
    ],
    [
      'old-browsers-share',
      [...many(8), ...many(2, { agent: 'Chrome/80.0' })],
      [...many(7), ...many(3, { agent: 'Chrome/80.0' })],
    ],
  ])('%s: normal at its threshold, an anomaly over it', (check, normal, excessive) => {
    expect(dayOf(normal)).not.toContain(check);
    expect(dayOf(excessive)).toContain(check);
  });

  it('WATCH-05: tells the fake Googlebot by its address, and says nothing without the list', () => {
    const requests = many(21, { agent: GOOGLEBOT });
    expect(names(checkDay(PERIOD, requests, () => false))).toContain('fake-googlebot');
    expect(names(checkDay(PERIOD, requests, () => true))).not.toContain('fake-googlebot');
    expect(names(checkDay(PERIOD, requests, null))).not.toContain('fake-googlebot');
  });

  it('compares a day with the median of the days before', () => {
    const usual: WatchDay = {
      ...summarizeDay('2026-12-25', []),
      bytes: 100,
      cacheShare: 0.6,
      pages: [{ path: '/a', count: 20 }],
    };
    const day = {
      ...usual,
      day: '2026-12-26',
      bytes: 201,
      cacheShare: 0.3,
      pages: [
        { path: '/a', count: 200 },
        { path: '/b', count: 100 },
      ],
    };
    const previous = [usual, usual, usual];
    const found = compareDay(PERIOD, day, previous);
    expect(names(found)).toEqual(['bytes-served', 'cache-share-lost', 'page-surge']);
    expect(found.at(-1)?.subject).toBe('/b');
    expect(compareDay(PERIOD, usual, previous)).toEqual([]);
    expect(compareDay(PERIOD, day, [usual, usual])).toEqual([]);
  });

  it('counts apart the readers, the named crawlers, and the disguised ones', () => {
    const day = summarizeDay('2026-12-26', [
      ...readers(5),
      ...many(3, { agent: GOOGLEBOT }),
      ...many(2, { address: '192.0.2.1' }),
    ]);
    expect(day).toMatchObject({
      readerPageReads: 5,
      crawlerPageReads: 3,
      disguisedPageReads: 2,
      disguisedAddresses: 1,
    });
    expect(day.pages).toEqual([{ path: '/guides-pratiques/choisir-matelas', count: 10 }]);
  });
});

async function statusOf(url: string, path: string, key: string): Promise<number> {
  const headers = { Authorization: `Bearer ${key}` };
  const answer = await fetch(`${url}${path}`, { method: 'POST', headers });
  return answer.status;
}

describe('the operations and the MCP server of the watch', () => {
  let server: Awaited<ReturnType<typeof serve>>;

  beforeAll(async () => {
    server = await serve((incoming, response) =>
      handleWatchRequest(incoming, response, KEY_DIGESTS.reading),
    );
  });
  afterAll(() => server.close());
  beforeEach(() => {
    vi.mocked(readRequests).mockReset().mockResolvedValue([]);
    vi.mocked(readGooglebotAddresses)
      .mockReset()
      .mockResolvedValue(() => true);
  });

  async function call(name: string, input: Record<string, unknown> = {}): Promise<unknown> {
    const client = new Client({ name: 'test', version: '1.0.0' });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(`${server.url}/mcp/watch`), {
        requestInit: { headers: { Authorization: `Bearer ${READING_KEY}` } },
      }),
    );
    const result = await client.callTool({ name, arguments: input });
    await client.close();
    const [content] = result.content as { text: string }[];
    return JSON.parse(content?.text ?? 'null');
  }

  it('WATCH-01, WATCH-03, WATCH-07: keeps the last hour, once, without an address', async () => {
    const now = new Date();
    vi.mocked(readRequests).mockResolvedValue(many(61, { at: now.getTime() }));
    await watchHour.execute(now);
    await watchHour.execute(now);
    const { hours } = (await call('get-site-health')) as { hours: WatchHour[] };
    expect(hours).toHaveLength(1);
    expect(hours[0]).toMatchObject({ requests: 61, pageReads: 61 });
    const { items } = (await call('list-anomalies')) as { items: WatchAnomaly[] };
    expect(items.map(item => item.check)).toEqual(['address-pages-per-minute']);
    const stored = await Promise.all(
      ['watch_hours', 'watch_anomalies'].map(name => getFirestore().collection(name).get()),
    );
    const texts = stored.flatMap(snapshot =>
      snapshot.docs.map(item => JSON.stringify(item.data())),
    );
    expect(texts.join('')).not.toContain(ADDRESS);
    expect(await call('list-anomalies', { severity: 'C' })).toEqual({ items: [] });
  });

  it('WATCH-01: keeps yesterday in France', async () => {
    vi.mocked(readRequests).mockResolvedValue(many(201));
    await watchDay.execute(new Date());
    const [, from, to] = vi.mocked(readRequests).mock.calls[0] ?? [];
    expect((to as Date).getTime() - (from as Date).getTime()).toBeGreaterThan(22 * 60 * 60 * 1000);
    const { days } = (await call('get-traffic')) as { days: WatchDay[] };
    expect(days[0]).toMatchObject({ requests: 201, disguisedAddresses: 1 });
  });

  it('WATCH-06: a source that cannot be read is an anomaly', async () => {
    vi.mocked(readRequests).mockRejectedValue(new Error('403'));
    await expect(watchHour.execute(new Date())).rejects.toThrow('403');
    vi.mocked(readRequests).mockResolvedValue([]);
    vi.mocked(readGooglebotAddresses).mockRejectedValue(new Error('500'));
    await watchDay.execute(new Date());
    const { items } = (await call('list-anomalies')) as { items: WatchAnomaly[] };
    expect(items.map(item => item.subject)).toEqual(['Cloud Logging', 'Addresses of Googlebot']);
  });

  it('SEC-44: refuses a call without its key, and any other path', async () => {
    expect(await statusOf(server.url, '/mcp/watch', 'wrong')).toBe(401);
    expect(await statusOf(server.url, '/mcp/admin', READING_KEY)).toBe(404);
  });
});
