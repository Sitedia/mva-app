import { afterEach, describe, expect, it, vi } from 'vitest';
import { readSettings } from './settings';

function stubSettings(administratorEmails: string): void {
  vi.stubEnv('SITE_URL', 'https://ma-voiture-amenagee.fr');
  vi.stubEnv('SITE_FUNCTION_URL', 'https://example.test/site');
  vi.stubEnv('MEDIA_BUCKET', 'media');
  vi.stubEnv('ADMINISTRATOR_EMAILS', administratorEmails);
}

describe('readSettings', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('reads several administrators separated by commas (ANA-06)', () => {
    stubSettings(' Un@exemple.fr , deux@exemple.fr,');
    expect(readSettings().administratorEmails).toEqual(['un@exemple.fr', 'deux@exemple.fr']);
  });

  it('refuses an invalid administrator address (ANA-06)', () => {
    stubSettings('un@exemple.fr,pas-une-adresse');
    expect(() => readSettings()).toThrow('ADMINISTRATOR_EMAILS');
  });

  it('refuses an empty list of administrators (ANA-06)', () => {
    stubSettings(' , ');
    expect(() => readSettings()).toThrow('ADMINISTRATOR_EMAILS');
  });
});
