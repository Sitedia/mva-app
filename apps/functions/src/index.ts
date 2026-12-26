/**
 * The Cloud Functions of MVA App: admin, the interface of the corpus, site, the operations of the site, and the watch
 * of the site: two schedules and an MCP server (technical architecture, section 6.2).
 */
import { initializeApp } from 'firebase-admin/app';
import { onRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { handleAdminRequest } from './admin.js';
import * as watchDayOperation from './operations/watch-day.js';
import * as watchHourOperation from './operations/watch-hour.js';
import {
  administratorEmails,
  administratorKeyDigest,
  readingKeyDigest,
  visitorDigestSecret,
  watchKeyDigest,
} from './secrets.js';
import { settings } from './settings.js';
import { handleSiteRequest } from './site.js';
import { handleWatchRequest } from './watch.js';

initializeApp();

export const admin = onRequest(
  {
    region: settings.region,
    serviceAccount: settings.functionsServiceAccount,
    secrets: [administratorKeyDigest, readingKeyDigest],
    // SEC-30: one instance bounds the cost of a runaway script.
    maxInstances: 1,
    timeoutSeconds: 300,
    // DEC-404: the translations arrive in one request, which passed 512 MiB once read.
    memory: '1GiB',
    invoker: 'public',
  },
  (request, response) =>
    handleAdminRequest(request, response, {
      administrator: administratorKeyDigest.value(),
      reading: readingKeyDigest.value(),
    }),
);

export const site = onRequest(
  {
    region: settings.region,
    serviceAccount: settings.functionsServiceAccount,
    secrets: [visitorDigestSecret, administratorEmails],
    minInstances: settings.siteMinInstances,
    maxInstances: settings.siteMaxInstances,
    // DEC-397: 80 by default, which filled the one processor of an instance long before Cloud Run opened another.
    concurrency: 20,
    timeoutSeconds: 60,
    memory: '512MiB',
    // SEC-03: Cloud Run refuses any caller but the service account of apps/web.
    invoker: settings.webServiceAccount,
  },
  handleSiteRequest,
);

/** DEC-407: an account of its own reads the logs, so that the functions of the site gain no right. */
const watchOptions = {
  region: settings.region,
  serviceAccount: settings.watchServiceAccount,
  maxInstances: 1,
  memory: '512MiB',
} as const;

export const watch = onRequest(
  { ...watchOptions, secrets: [watchKeyDigest], timeoutSeconds: 60, invoker: 'public' },
  (request, response) => handleWatchRequest(request, response, watchKeyDigest.value()),
);

// The log of the CDN arrives a few minutes late. The clock gives the period, not `scheduleTime`: a run started by hand
// carries the time of the next one.
export const watchHour = onSchedule(
  { ...watchOptions, schedule: '20 * * * *', timeZone: 'Europe/Paris', timeoutSeconds: 540 },
  () => watchHourOperation.execute(new Date()),
);

export const watchDay = onSchedule(
  { ...watchOptions, schedule: '40 6 * * *', timeZone: 'Europe/Paris', timeoutSeconds: 540 },
  () => watchDayOperation.execute(new Date()),
);
