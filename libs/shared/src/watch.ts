/**
 * The watch of the site (watch specification): the totals of its requests, by hour and by day, and the anomalies found
 * in them. None of them holds an address, an agent, or a question of a reader (WATCH-03).
 */
import { z } from 'zod';

/** A: act now; B: look at it today; C: worth knowing. */
export const watchSeverity = z.enum(['A', 'B', 'C']);
export type WatchSeverity = z.infer<typeof watchSeverity>;

export type WatchAnomaly = {
  check: string;
  severity: WatchSeverity;
  /** The crawler, the path, or the network prefix concerned, when there is one. */
  subject: string | null;
  value: number;
  threshold: number;
  from: string;
  to: string;
  advice: string;
};

export type WatchHour = {
  from: string;
  requests: number;
  pageReads: number;
  errors: number;
  /** Requests closed before an answer: no status. */
  cut: number;
  readerP95Ms: number | null;
  readerP99Ms: number | null;
  siteP95Ms: number | null;
  chatP95Ms: number | null;
  adminErrors: number;
  crawlers: Record<string, number>;
};

export type WatchPath = { path: string; count: number };

export type WatchDay = {
  day: string;
  requests: number;
  bytes: number;
  cacheShare: number;
  /** Pages read by the probable readers, by the crawlers that give their name, and by the disguised ones. */
  readerPageReads: number;
  crawlerPageReads: number;
  disguisedPageReads: number;
  disguisedAddresses: number;
  crawlers: Record<string, number>;
  pages: WatchPath[];
  heaviestFiles: WatchPath[];
};

export const listAnomaliesInput = z.object({
  days: z.number().int().min(1).max(90).default(7),
  severity: watchSeverity.optional(),
});
export type ListAnomaliesInput = z.infer<typeof listAnomaliesInput>;

export const getSiteHealthInput = z.object({
  hours: z.number().int().min(1).max(168).default(24),
});
export type GetSiteHealthInput = z.infer<typeof getSiteHealthInput>;

export const getTrafficInput = z.object({
  days: z.number().int().min(1).max(30).default(7),
});
export type GetTrafficInput = z.infer<typeof getTrafficInput>;
