/**
 * The contract of `record-amazon-earnings` (EARN-01, DEC-402): what the Amazon Associates programme says of each day of
 * a store, sums only, never a person nor an order.
 */
import { z } from 'zod';

const count = z.number().int().min(0).max(1_000_000);
const amount = z.number().min(-1_000_000).max(1_000_000);

const dayEarnings = z.strictObject({
  day: z.iso.date(),
  clicks: count,
  ordered_items: count,
  ordered_amount: amount,
  /** Net of the returns: a day of returns alone is negative. */
  shipped_items: z.number().int().min(-1_000_000).max(1_000_000),
  returned_items: count,
  shipped_revenue: amount,
  earnings: amount,
  bonus: amount,
});
export type DayEarnings = z.infer<typeof dayEarnings>;

const storeEarnings = z.strictObject({
  /** The country and the tracking id of the store: `FR/carcamping01-21`. */
  store: z.string().regex(/^[A-Z]{2}\/[\da-z-]{1,60}$/),
  days: z.array(dayEarnings).max(1000),
});

export const recordAmazonEarningsInput = z.strictObject({
  stores: z.array(storeEarnings).min(1).max(20),
  /** The days that PostHog already holds: kept as sent, without sending them again. */
  alreadySent: z.boolean().default(false),
});
export type RecordAmazonEarningsInput = z.infer<typeof recordAmazonEarningsInput>;
