/**
 * The integration tests: the functions on the resources of the DEV project (Vertex AI, Firestore), with the
 * Application Default Credentials of the developer. Run by the target `functions:integration` only, never by
 * `functions:test`: they cost a few calls to the models.
 */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@mva/shared': fileURLToPath(new URL('../../libs/shared/src/index.ts', import.meta.url)),
    },
  },
  test: {
    include: ['integration/**/*.test.ts'],
    fileParallelism: false,
    setupFiles: ['integration/setup.ts'],
    testTimeout: 120_000,
    hookTimeout: 300_000,
    env: {
      GCLOUD_PROJECT: 'std-mva-dev',
      VISITOR_DIGEST_SECRET: 'integration-visitor-secret',
    },
  },
});
