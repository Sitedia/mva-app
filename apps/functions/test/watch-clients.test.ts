/** The two reads of the watch outside Firestore: the logs of Google Cloud, and the addresses of Googlebot. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readRequests } from '../src/clients/cloud-logging.js';
import { readGooglebotAddresses } from '../src/clients/googlebot-addresses.js';

vi.mock('firebase-admin/app', async importOriginal => ({
  ...(await importOriginal<typeof import('firebase-admin/app')>()),
  applicationDefault: () => ({ getAccessToken: async () => ({ access_token: 'token' }) }),
}));
vi.mock('node:timers/promises', () => ({ setTimeout: vi.fn() }));

const FROM = new Date('2026-12-26T09:00:00.000Z');
const TO = new Date('2026-12-26T10:00:00.000Z');

function answers(...bodies: [unknown, number?][]) {
  const fetched = vi.fn<typeof fetch>();
  for (const [body, status = 200] of bodies) {
    fetched.mockResolvedValueOnce(Response.json(body, { status }));
  }
  vi.stubGlobal('fetch', fetched);
  return fetched;
}

afterEach(() => vi.unstubAllGlobals());

describe('the logs', () => {
  it('WATCH-01: reads every page, tries again after a refusal for the quota, and drops the parameters', async () => {
    const entry = {
      timestamp: '2026-12-26T09:10:00.5Z',
      httpRequest: {
        requestMethod: 'GET',
        requestUrl: 'https://ma-voiture-amenagee.fr/recherche?q=secret&_rsc=1',
        status: 200,
        latency: '0.1655s',
        responseSize: '2030',
        cacheHit: true,
        userAgent: 'agent',
        remoteIp: '203.0.113.7',
      },
    };
    const fetched = answers(
      [{}, 429],
      [{ entries: [entry, { timestamp: entry.timestamp }], nextPageToken: 'next' }],
      [{ entries: [{ ...entry, httpRequest: { requestUrl: 'https://x.fr/' } }] }],
    );
    const requests = await readRequests('run.googleapis.com/requests', FROM, TO);
    expect(fetched).toHaveBeenCalledTimes(3);
    expect(requests).toHaveLength(2);
    expect(requests[0]).toMatchObject({
      path: '/recherche',
      isPrefetch: true,
      latencyMs: 166,
      responseBytes: 2030,
      isCacheHit: true,
    });
    expect(requests[1]).toMatchObject({ status: null, latencyMs: null, agent: '' });
    expect(JSON.stringify(requests)).not.toContain('secret');
  });

  it('stops at a refusal that waiting does not change', async () => {
    const fetched = answers([{}, 403]);
    await expect(
      readRequests('firebaseapphosting.googleapis.com/requests', FROM, TO),
    ).rejects.toThrow('403');
    expect(fetched).toHaveBeenCalledTimes(1);
  });
});

describe('WATCH-05: the addresses of Googlebot', () => {
  it('knows its networks', async () => {
    answers([{ prefixes: [{ ipv4Prefix: '192.0.2.0/27' }, { ipv6Prefix: '2001:db8:4::/64' }] }]);
    const isGooglebot = await readGooglebotAddresses();
    expect(isGooglebot('192.0.2.5')).toBe(true);
    expect(isGooglebot('192.0.2.200')).toBe(false);
    expect(isGooglebot('2001:db8:4::1')).toBe(true);
  });

  it('refuses an answer in error', async () => {
    answers([{}, 500]);
    await expect(readGooglebotAddresses()).rejects.toThrow('500');
  });
});
