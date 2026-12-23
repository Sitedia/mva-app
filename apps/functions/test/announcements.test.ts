/**
 * The announcements of the banner (ANN-01, ANN-02, DEC-321): sent with publish-showrooms, kept in their own
 * collection, and read whole by list-announcements.
 */
import { describe, expect, it } from 'vitest';
import { ProblemError, type PublishShowroomsInput } from '@mva/shared';
import { readEvents } from '../src/firestore/events.js';
import * as listAnnouncements from '../src/operations/list-announcements.js';
import * as publishShowrooms from '../src/operations/publish-showrooms.js';
import { rejectionOf } from './fixtures.js';

const caller = { actor: 'ADMINISTRATOR' as const };

const DANGER = {
  code: 'danger-planches-et-caissons',
  level: 'warning' as const,
  title: 'Danger',
  text: 'Cette pratique est dangereuse. Préférez des aménagements **semi-rigides**.',
  action: { label: 'En savoir plus', path: '/caissons-amenagement#un-bloc-lourd' },
  start: '2026-12-15',
  end: '2029-12-31',
  translations: {
    en: {
      title: null,
      text: 'This practice is dangerous.',
      action: { label: 'Learn more', path: '/en/storage-boxes#a-heavy-block' },
    },
  },
};

const OUTAGE = {
  code: 'panne-du-chat',
  level: 'error' as const,
  title: null,
  text: 'Léo répond plus lentement ce soir.',
  action: null,
  start: '2026-12-11',
  end: '2026-12-12',
  translations: {},
};

function request(announcements: unknown[], language = 'fr'): unknown {
  return { language, shops: [], showrooms: [], announcements };
}

async function publish(announcements: unknown[], language = 'fr') {
  const input = publishShowrooms.inputSchema.parse(request(announcements, language));
  return publishShowrooms.execute(input as PublishShowroomsInput, caller);
}

async function listed() {
  const answer = await listAnnouncements.execute();
  return answer.items;
}

function isAccepted(announcement: Record<string, unknown>): boolean {
  return publishShowrooms.inputSchema.safeParse(request([{ ...DANGER, ...announcement }])).success;
}

describe('publish-showrooms: the announcements', () => {
  it('ANN-01, ANN-02: replaces the collection as a whole, and list-announcements reads every one', async () => {
    expect(await listed()).toEqual([]);
    const answer = await publish([DANGER, OUTAGE]);
    expect(answer.announcements).toBe(2);
    const items = await listed();
    expect(items.toSorted((first, second) => first.code.localeCompare(second.code))).toEqual([
      DANGER,
      OUTAGE,
    ]);
    await publish([OUTAGE]);
    expect(await listed()).toEqual([OUTAGE]);
    const events = await readEvents({ types: ['ShowroomsPublishedEvent'], limit: 10 });
    expect(events.items.map(event => event.payload['announcements'])).toEqual([
      ['danger-planches-et-caissons', 'panne-du-chat'],
      ['panne-du-chat'],
    ]);
  });

  it('ANN-01: a corpus without announcements removes them; another language never writes them', async () => {
    await publish([DANGER]);
    const english = await publish([DANGER], 'en');
    expect(english.announcements).toBe(0);
    expect(await listed()).toEqual([DANGER]);
    const input = publishShowrooms.inputSchema.parse({ shops: [], showrooms: [] });
    await publishShowrooms.execute(input, caller);
    expect(await listed()).toEqual([]);
  });

  it('ANN-01: refuses a code sent twice, with nothing written', async () => {
    const error = await rejectionOf(publish([DANGER, { ...DANGER, level: 'info' }]));
    expect(error).toBeInstanceOf(ProblemError);
    expect((error as ProblemError).definition.code).toBe('VALIDATION_FAILED');
    expect(await listed()).toEqual([]);
  });

  it('ANN-01: refuses, in the schema, a text too long or on two lines, a path of another site, and dates out of order', () => {
    expect(isAccepted({})).toBe(true);
    expect(isAccepted({ text: 'a'.repeat(221) })).toBe(false);
    expect(isAccepted({ text: 'Deux\nlignes' })).toBe(false);
    expect(isAccepted({ title: 'Un titre bien trop long ici' })).toBe(false);
    expect(isAccepted({ level: 'success' })).toBe(false);
    expect(isAccepted({ code: 'Danger' })).toBe(false);
    expect(isAccepted({ action: { label: 'Voir', path: 'https://example.com/' } })).toBe(false);
    expect(isAccepted({ action: { label: 'Voir', path: '//example.com/' } })).toBe(false);
    expect(isAccepted({ end: '2026-12-14' })).toBe(false);
    expect(isAccepted({ refs: ['planche'] })).toBe(false);
    // ANN-07: a translation in a language of the site, its action on the site, nothing else.
    expect(isAccepted({ translations: { fr: DANGER.translations.en } })).toBe(false);
    expect(isAccepted({ translations: { en: { ...DANGER.translations.en, refs: [] } } })).toBe(
      false,
    );
    expect(
      isAccepted({
        translations: {
          en: { ...DANGER.translations.en, action: { label: 'Go', path: '//x.org' } },
        },
      }),
    ).toBe(false);
  });
});
