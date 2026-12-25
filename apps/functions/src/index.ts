/**
 * The Cloud Functions of MVA App: admin, the interface of the corpus, and site, the operations of the site
 * (technical architecture, section 6.2).
 */
import { initializeApp } from 'firebase-admin/app';
import { onRequest } from 'firebase-functions/v2/https';
import { handleAdminRequest } from './admin.js';
import {
  administratorEmails,
  administratorKeyDigest,
  readingKeyDigest,
  visitorDigestSecret,
} from './secrets.js';
import { settings } from './settings.js';
import { handleSiteRequest } from './site.js';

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
