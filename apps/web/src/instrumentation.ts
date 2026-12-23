/**
 * Runs once when the server starts: a missing setting stops the site before it serves a page (section 10).
 */
import { readSettings } from './settings/settings';

export function register(): void {
  if (process.env['NEXT_RUNTIME'] !== 'nodejs') return;
  readSettings();
}
