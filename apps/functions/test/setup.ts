/**
 * Runs before each test file: connects the Admin SDK to the emulators, replaces the clients of Vertex AI and of the
 * media bucket with fakes, and empties Firestore before each test.
 */
import { getApps, initializeApp } from 'firebase-admin/app';
import { beforeEach, vi } from 'vitest';
import { forgetComplianceRules } from '../src/firestore/compliance-rules.js';
import { forgetFacetIndex } from '../src/firestore/facets.js';
import { forgetTranslationPublications } from '../src/firestore/translations.js';
import * as fakeClients from './fake-clients.js';

if (!process.env['FIRESTORE_EMULATOR_HOST']) {
  throw new Error('The tests need the emulators: run pnpm nx run functions:test.');
}

if (getApps().length === 0) initializeApp({ projectId: 'demo-mva' });

// Each fake client exports the functions of the client that it replaces.
vi.mock('../src/clients/vertex-embedding.js', () => import('./fake-clients.js'));
vi.mock('../src/clients/vertex-ranking.js', () => import('./fake-clients.js'));
vi.mock('../src/clients/gemini.js', () => import('./fake-clients.js'));
vi.mock('../src/clients/media-bucket.js', () => import('./fake-clients.js'));

beforeEach(async () => {
  fakeClients.reset();
  // CONF-02: the rules of a test never leak into the next one through the cache of the chat.
  forgetComplianceRules();
  forgetFacetIndex();
  forgetTranslationPublications();
  const host = process.env['FIRESTORE_EMULATOR_HOST'] ?? '';
  await fetch(`http://${host}/emulator/v1/projects/demo-mva/databases/(default)/documents`, {
    method: 'DELETE',
  });
});
