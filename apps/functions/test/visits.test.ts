/**
 * The measure of the audience: the command record-visit and its events (VISIT-01 to VISIT-05), and the window of
 * time of list-events (EVT-14).
 */
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { RecordVisitInput } from '@mva/shared';
import { appendEvent, readEvents } from '../src/firestore/events.js';
import * as recordVisit from '../src/operations/record-visit.js';
import { handleSiteRequest } from '../src/site.js';
import { VISITS_PER_MINUTE } from '../src/visits/rate-limit.js';
import { post } from './fixtures.js';
import { serve } from './http-server.js';

let server: Awaited<ReturnType<typeof serve>>;

beforeAll(async () => {
  server = await serve(handleSiteRequest);
});
afterAll(() => server.close());

const IDENTIFIERS = {
  visitor: '0b8f6a4e-2f1c-4c55-9a51-0d2f0f3c1a01',
  visit: '0b8f6a4e-2f1c-4c55-9a51-0d2f0f3c1a02',
  pageView: '0b8f6a4e-2f1c-4c55-9a51-0d2f0f3c1a03',
};

function pageVisit(): RecordVisitInput {
  return {
    kind: 'page',
    ...IDENTIFIERS,
    path: '/guides-pratiques/dormir-dans-sa-voiture',
    pageType: 'guide',
    slug: 'dormir-dans-sa-voiture',
    entry: true,
    previousPath: null,
    referrer: 'www.google.com',
    utm: { source: 'google', medium: 'cpc', campaign: '123', content: null, term: null },
    device: 'mobile',
    browser: 'chrome',
    viewportWidth: '<480',
    activeMs: 42_000,
    maxDepth: 80,
    endOfText: true,
    sections: [{ id: 'chapitre-1', reachedMs: 1200, activeMs: 20_000 }],
    gear: {
      seen: true,
      seenMs: 3000,
      shown: [{ code: 'bouilloire-vegena-500ml', circle: 'near', position: 1 }],
      row: { length: 5, initial: 1, furthest: 3, scrolled: true, swipes: 2 },
    },
    clicks: {
      continue: ['same-topic'],
      ask: 0,
      followUp: 0,
      internalLinks: ['/eau'],
      social: ['YouTube'],
    },
    interactions: 12,
  };
}

function productClick(): RecordVisitInput {
  return {
    kind: 'product-click',
    ...IDENTIFIERS,
    path: '/guides-pratiques/dormir-dans-sa-voiture',
    pageType: 'guide',
    slug: 'dormir-dans-sa-voiture',
    code: 'bouilloire-vegena-500ml',
    shop: 'Amazon',
    affiliate: true,
    place: 'in-text',
    position: null,
    circle: null,
    target: 'product',
    selection: null,
  };
}

const SITE = { actor: 'SITE' as const };

describe('record-visit', () => {
  it('VISIT-01, VISIT-05: a page view appends its PageVisitedEvent, without kind, kept 25 months', async () => {
    await recordVisit.execute(recordVisit.inputSchema.parse(pageVisit()), SITE);
    const journal = await readEvents({ limit: 10 });
    const { kind: _kind, ...payload } = pageVisit();
    expect(journal.items).toMatchObject([
      { type: 'PageVisitedEvent', actor: 'SITE', origin: null, payload },
    ]);
    const stored = await getFirestore().collection('events').doc('000000000001').get();
    const days = ((stored.get('expireAt') as Timestamp).toMillis() - Date.now()) / 86_400_000;
    expect(Math.round(days)).toBe(758);
  });

  it('VISIT-01: a click on a product appends its ProductLinkClickedEvent', async () => {
    await recordVisit.execute(recordVisit.inputSchema.parse(productClick()), SITE);
    const journal = await readEvents({ limit: 10 });
    expect(journal.items[0]).toMatchObject({
      type: 'ProductLinkClickedEvent',
      payload: { code: 'bouilloire-vegena-500ml', place: 'in-text', target: 'product' },
    });
    expect(journal.items[0]?.payload).not.toHaveProperty('kind');
  });

  it('VISIT-08: a click on a list keeps its code and its rank; a click of an older browser is a product', () => {
    const list = recordVisit.inputSchema.parse({
      ...productClick(),
      code: null,
      place: 'selection-row',
      position: 2,
      circle: 'near',
      target: 'selection',
      selection: 'selection-toilettes-debutant',
    });
    expect(list).toMatchObject({ target: 'selection', selection: 'selection-toilettes-debutant' });
    const {
      target: _target,
      selection: _selection,
      ...older
    } = productClick() as Record<string, unknown>;
    expect(recordVisit.inputSchema.parse({ ...older, place: 'gear-row' })).toMatchObject({
      target: 'product',
      selection: null,
    });
  });

  it('VISIT-08: the opening of the menu of a product appends its ProductMenuOpenedEvent', async () => {
    const { code, path, pageType, slug, visitor, visit, pageView } = productClick() as Extract<
      RecordVisitInput,
      { kind: 'product-click' }
    >;
    const opened = { kind: 'product-menu', visitor, visit, pageView, path, pageType, slug, code };
    await recordVisit.execute(recordVisit.inputSchema.parse(opened), SITE);
    const journal = await readEvents({ limit: 10 });
    expect(journal.items[0]).toMatchObject({
      type: 'ProductMenuOpenedEvent',
      payload: { code: 'bouilloire-vegena-500ml', pageType: 'guide' },
    });
    expect(recordVisit.inputSchema.safeParse({ ...opened, shop: 'Amazon' }).success).toBe(false);
  });

  it('VISIT-03: refuses an unknown field, a path with a host or a query, and a full referrer', () => {
    const schema = recordVisit.inputSchema;
    const isRefused = (change: object): boolean =>
      !schema.safeParse({ ...pageVisit(), ...change }).success;
    expect(isRefused({ email: 'x@example.com' })).toBe(true);
    expect(isRefused({ path: '//evil.example/page' })).toBe(true);
    expect(isRefused({ path: 'https://evil.example/' })).toBe(true);
    expect(isRefused({ path: '/page?gclid=1' })).toBe(true);
    expect(isRefused({ path: `/${'a'.repeat(300)}` })).toBe(true);
    expect(isRefused({ referrer: 'https://www.google.com/' })).toBe(true);
    expect(isRefused({})).toBe(false);
  });

  it('VISIT-07, DEC-200: the panels, each absent, folded or opened, are optional for an older browser', () => {
    const schema = recordVisit.inputSchema;
    const panels = { safety: 'opened', sources: 'closed', testimonies: 'none' };
    expect(schema.safeParse({ ...pageVisit(), panels }).success).toBe(true);
    expect(schema.safeParse(pageVisit()).success).toBe(true);
    expect(
      schema.safeParse({ ...pageVisit(), panels: { ...panels, safety: 'seen' } }).success,
    ).toBe(false);
    expect(
      schema.safeParse({ ...pageVisit(), panels: { ...panels, gear: 'opened' } }).success,
    ).toBe(false);
  });

  it('VISIT-06, DEC-201: the code of a campaign, short and in lower case, is optional for an older browser', () => {
    const schema = recordVisit.inputSchema;
    expect(schema.safeParse({ ...pageVisit(), campaignCode: 'c1' }).success).toBe(true);
    expect(schema.safeParse({ ...pageVisit(), campaignCode: null }).success).toBe(true);
    expect(schema.safeParse({ ...pageVisit(), campaignCode: 'C1' }).success).toBe(false);
    expect(schema.safeParse({ ...pageVisit(), campaignCode: 'carte-1' }).success).toBe(false);
  });

  it('VISIT-02: the route refuses a body larger than 16 KB', async () => {
    const answer = await post(`${server.url}/commands/record-visit`, {
      ...pageVisit(),
      padding: 'x'.repeat(17 * 1024),
    });
    expect(answer).toMatchObject({ status: 413, body: { code: 'PAYLOAD_TOO_LARGE' } });
  });

  it('VISIT-04: limits the measures of one address, in memory, and never stores the address', async () => {
    const headers = { 'X-Visitor-Address': '203.0.113.9' };
    for (let index = 0; index < VISITS_PER_MINUTE; index += 1) {
      const answer = await post(`${server.url}/commands/record-visit`, productClick(), headers);
      expect(answer.status).toBe(200);
    }
    const refused = await post(`${server.url}/commands/record-visit`, productClick(), headers);
    expect(refused).toMatchObject({ status: 429, body: { code: 'VISIT_RATE_LIMITED' } });
    const other = await post(`${server.url}/commands/record-visit`, productClick(), {
      'X-Visitor-Address': '203.0.113.10',
    });
    expect(other.status).toBe(200);
    const journal = await readEvents({ limit: 200 });
    expect(JSON.stringify(journal)).not.toContain('203.0.113');
  });
});

async function appendAt(type: string, time: string): Promise<void> {
  const position = await appendEvent({ type, actor: 'SITE', origin: null, payload: {} });
  await getFirestore()
    .collection('events')
    .doc(String(position).padStart(12, '0'))
    .update({ occurredAt: Timestamp.fromDate(new Date(time)) });
}

describe('list-events window', () => {
  it('EVT-14: reads the events of a window, its start included and its end excluded', async () => {
    await appendAt('PageVisitedEvent', '2026-11-14T23:00:00Z');
    await appendAt('PageVisitedEvent', '2026-11-15T00:00:00Z');
    await appendAt('ProductLinkClickedEvent', '2026-11-15T12:00:00Z');
    await appendAt('PageVisitedEvent', '2026-11-16T00:00:00Z');
    const window = {
      occurredAfter: '2026-11-15T00:00:00Z',
      occurredBefore: '2026-11-16T00:00:00Z',
    };
    const day = await readEvents({ ...window, limit: 100 });
    expect(day.items.map(item => item.position)).toEqual([2, 3]);
    const pages = await readEvents({ ...window, types: ['PageVisitedEvent'], limit: 100 });
    expect(pages.items.map(item => item.position)).toEqual([2]);
    const first = await readEvents({ ...window, limit: 1 });
    expect(first).toMatchObject({ items: [{ position: 2 }], next: 2 });
    const second = await readEvents({ ...window, after: 2, limit: 1 });
    expect(second).toMatchObject({ items: [{ position: 3 }], next: null });
    const future = await readEvents({ occurredAfter: '2027-01-01T00:00:00Z', limit: 100 });
    expect(future).toEqual({ items: [], next: null });
    const open = await readEvents({ occurredAfter: '2026-11-15T12:00:00Z', limit: 100 });
    expect(open.items.map(item => item.position)).toEqual([3, 4]);
  });

  it('EVT-14: refuses a time that is not ISO 8601', async () => {
    const { listEventsInput } = await import('@mva/shared');
    expect(listEventsInput.safeParse({ occurredAfter: 'hier' }).success).toBe(false);
    expect(listEventsInput.safeParse({ occurredAfter: '2026-11-15T00:00:00Z' }).success).toBe(true);
  });
});
