/**
 * The tests of the functions run against the Firebase emulators (Firestore, Authentication), started by the target
 * `functions:test`, with fake clients for Vertex AI and the media bucket.
 */
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@mva/shared': fileURLToPath(new URL('../../libs/shared/src/index.ts', import.meta.url)),
    },
  },
  test: {
    include: ['test/**/*.test.ts'],
    // The paths of the report start at the root of the repository, where SonarQube reads them.
    coverage: {
      include: ['src/**/*.ts', '../../libs/shared/src/**/*.ts'],
      allowExternal: true,
      reporter: [['lcovonly', { projectRoot: '../..' }], 'text-summary'],
    },
    // The tests share one emulator, which each test empties.
    fileParallelism: false,
    setupFiles: ['test/setup.ts'],
    env: {
      GCLOUD_PROJECT: 'demo-mva',
      VERTEX_AI_LOCATION: 'europe-west9',
      CHAT_MODEL_LOCATION: 'eu',
      RANKING_LOCATION: 'eu',
      EMBEDDING_MODEL: 'test-embedding',
      RANKING_MODEL: 'test-ranking',
      CHAT_MODEL: 'test-chat',
      CHAT_FALLBACK_MODEL: 'test-chat-lighter',
      SITE_MIN_INSTANCES: '0',
      SITE_MAX_INSTANCES: '1',
      CHAT_VISITOR_QUOTA: '2',
      CHAT_READER_QUOTA: '4',
      SEARCH_VISITOR_QUOTA: '2',
      SEARCH_READER_QUOTA: '4',
      CHAT_DAILY_CEILING: '5',
      SEARCH_DAILY_CEILING: '5',
      MCP_READER_QUOTA: '2',
      MCP_DAILY_CEILING: '3',
      MCP_RESOURCE: 'https://example.org/mcp',
      MCP_AUTHORIZATION_SERVER: 'https://example.auth0.com/',
      ADMINISTRATOR_EMAILS: 'administrateur@example.org, session@example.org',
      BLOCKED_EMAIL_DOMAINS: 'yopmail.com, jetable.org',
      QUESTION_RETENTION_DAYS: '365',
      VISIT_RETENTION_DAYS: '758',
      // The digest of the key of the tests, `local-administrator-key`: never a key of an environment.
      ADMIN_KEY_DIGEST: 'dff79f12b8a02b01e802f633d7bfa7783c2f13894dae45346b3cf3a2137305cb',
      READING_KEY_DIGEST: createHash('sha256').update('local-reading-key').digest('hex'),
      VISITOR_DIGEST_SECRET: 'test-visitor-secret',
    },
  },
});
