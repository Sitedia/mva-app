/**
 * Runs before each integration test file: reads the settings of the functions from `.env`, and connects the Admin
 * SDK to the DEV project, with the Application Default Credentials of the developer. Nothing is emulated.
 */
import { getApps, initializeApp } from 'firebase-admin/app';
import { readFileSync } from 'node:fs';

if (process.env['FIRESTORE_EMULATOR_HOST']) {
  throw new Error('The integration tests read the DEV project: run them outside the emulators.');
}

const settingLines = ['.env', '.env.std-mva-dev'].flatMap(name =>
  readFileSync(new URL(`../${name}`, import.meta.url), 'utf8').split('\n'),
);
for (const line of settingLines) {
  const match = /^([A-Z_]+)=(.*)$/.exec(line.trim());
  if (match?.[1] && match[2] !== undefined) process.env[match[1]] ??= match[2];
}

if (getApps().length === 0) initializeApp({ projectId: 'std-mva-dev' });
