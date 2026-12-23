import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@mva/shared': fileURLToPath(new URL('../../libs/shared/src/index.ts', import.meta.url)),
      '@': fileURLToPath(new URL('src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    env: { ALLOWED_ADDRESSES: '*' },
    // The paths of the report start at the root of the repository, where SonarQube reads them.
    coverage: {
      include: ['src/**/*.ts', '../../libs/shared/src/**/*.ts'],
      allowExternal: true,
      reporter: [['lcovonly', { projectRoot: '../..' }], 'text-summary'],
    },
  },
});
