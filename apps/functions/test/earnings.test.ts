/** EARN-01 to EARN-04: the earnings of Amazon told to PostHog, each day by its difference with what was sent. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recordAmazonEarningsInput } from '@mva/shared';
import * as recordAmazonEarnings from '../src/operations/record-amazon-earnings.js';
import { settings } from '../src/settings.js';

const day = {
  day: '2026-12-01',
  clicks: 12,
  ordered_items: 2,
  ordered_amount: 80.5,
  shipped_items: 1,
  returned_items: 0,
  shipped_revenue: 40,
  earnings: 1.2,
  bonus: 0,
};

function commandOf(days: object[], options: { alreadySent?: boolean } = {}) {
  return recordAmazonEarningsInput.parse({
    stores: [{ store: 'FR/carcamping01-21', days }],
    ...options,
  });
}

type Batch = { historical_migration: boolean; batch: { uuid: string; properties: object }[] };

const fetched = vi.fn<typeof fetch>();
const batches = () =>
  fetched.mock.calls.map(([, init]) => JSON.parse(init?.body as string) as Batch);

beforeEach(() => {
  vi.stubGlobal('fetch', fetched);
  fetched.mockReset().mockImplementation(() => Promise.resolve(new Response()));
  settings.postHogKey = 'key';
});
afterEach(() => {
  vi.unstubAllGlobals();
  settings.postHogKey = '';
});

describe('record-amazon-earnings', () => {
  it('EARN-02: sends a day once, then only what Amazon corrected', async () => {
    const first = await recordAmazonEarnings.execute(commandOf([day]));
    expect(first).toEqual({ sent: 1, unchanged: 0 });
    expect(await recordAmazonEarnings.execute(commandOf([day]))).toEqual({ sent: 0, unchanged: 1 });
    await recordAmazonEarnings.execute(commandOf([{ ...day, returned_items: 1, earnings: 0.9 }]));
    const [sent, corrected] = batches().map(({ batch }) => batch[0]);
    expect(sent?.properties).toMatchObject({ earnings: 1.2, clicks: 12, correction: false });
    expect(corrected?.properties).toMatchObject({
      earnings: -0.3,
      revenue: -0.3,
      clicks: 0,
      returned_items: 1,
      correction: true,
    });
    expect(corrected?.uuid).not.toBe(sent?.uuid);
  });

  it('EARN-02: a day that PostHog refused leaves again, as the same event', async () => {
    fetched.mockResolvedValueOnce(new Response(null, { status: 500 }));
    await expect(recordAmazonEarnings.execute(commandOf([day]))).rejects.toThrow('500');
    expect(await recordAmazonEarnings.execute(commandOf([day]))).toEqual({ sent: 1, unchanged: 0 });
    const [refused, sent] = batches().map(({ batch }) => batch[0]?.uuid);
    expect(sent).toBe(refused);
  });

  it('EARN-03: the days of the past leave apart from those of today', async () => {
    const today = new Date().toISOString().slice(0, 10);
    await recordAmazonEarnings.execute(commandOf([day, { ...day, day: today }]));
    expect(batches().map(batch => batch.historical_migration)).toEqual([true, false]);
  });

  it('EARN-04: keeps the days already sent without sending them, and sends nothing without the key', async () => {
    await recordAmazonEarnings.execute(commandOf([day], { alreadySent: true }));
    expect(await recordAmazonEarnings.execute(commandOf([day]))).toEqual({ sent: 0, unchanged: 1 });
    settings.postHogKey = '';
    const other = commandOf([{ ...day, day: '2026-12-02' }]);
    expect(await recordAmazonEarnings.execute(other)).toEqual({ sent: 0, unchanged: 1 });
    expect(fetched).not.toHaveBeenCalled();
  });
});
