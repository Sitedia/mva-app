/**
 * ANN-03 to ANN-05, DEC-321: the announcements a page shows, their order, the pages without them, and the cookie of
 * the closed ones.
 */
import { describe, expect, it } from 'vitest';
import type { AnnouncementItem } from '@mva/shared';
import {
  closedOfCookie,
  closingCookie,
  cookieValue,
  inLanguage,
  isPathWithoutAnnouncements,
  shownAnnouncements,
  todayInParis,
} from './announcements';

function announcement(
  code: string,
  level: AnnouncementItem['level'],
  start: string,
  end: string,
): AnnouncementItem {
  return {
    code,
    level,
    title: null,
    text: 'Un texte.',
    action: null,
    start,
    end,
    translations: {},
  };
}

const DANGER = announcement('danger-planches', 'warning', '2026-12-15', '2029-12-31');
const NEWS = announcement('nouvelle-fiche', 'info', '2026-12-01', '2026-12-31');
const LATER_NEWS = announcement('autre-fiche', 'info', '2026-12-10', '2026-12-31');
const OUTAGE = announcement('panne-du-chat', 'error', '2026-12-16', '2026-12-16');

describe('shownAnnouncements (ANN-03)', () => {
  it('shows the announcements of the day only, from their first day to their last', () => {
    const items = [DANGER, NEWS];
    expect(shownAnnouncements(items, '2026-12-14', new Map()).map(item => item.code)).toEqual([
      'nouvelle-fiche',
    ]);
    expect(shownAnnouncements(items, '2026-12-15', new Map()).map(item => item.code)).toEqual([
      'danger-planches',
      'nouvelle-fiche',
    ]);
    expect(shownAnnouncements(items, '2030-01-01', new Map())).toEqual([]);
  });

  it('puts the gravest first, then the latest started', () => {
    const items = [NEWS, DANGER, LATER_NEWS, OUTAGE];
    expect(shownAnnouncements(items, '2026-12-16', new Map()).map(item => item.code)).toEqual([
      'panne-du-chat',
      'danger-planches',
      'autre-fiche',
      'nouvelle-fiche',
    ]);
  });

  it('leaves out an announcement that the visitor closed', () => {
    const closed = closedOfCookie('danger-planches:2029-12-31', '2026-12-16');
    expect(shownAnnouncements([DANGER, NEWS], '2026-12-16', closed).map(item => item.code)).toEqual(
      ['nouvelle-fiche'],
    );
  });
});

describe('closedOfCookie and closingCookie (ANN-05)', () => {
  it('ignores the entries passed, unknown in shape, or empty', () => {
    const closed = closedOfCookie('a-passe:2026-01-01|<script>|bonne:2027-01-01||', '2026-12-16');
    expect([...closed]).toEqual([['bonne', '2027-01-01']]);
    expect(closedOfCookie(undefined, '2026-12-16').size).toBe(0);
  });

  it('adds the closed announcement, purges the passed ones, and lives until the farthest end', () => {
    const cookies = 'theme=dark; annonces-fermees=ancienne:2026-12-01|nouvelle-fiche:2026-12-31';
    expect(closingCookie(cookies, { code: 'panne-du-chat', end: '2026-12-17' }, '2026-12-16')).toBe(
      'annonces-fermees=nouvelle-fiche:2026-12-31|panne-du-chat:2026-12-17; Max-Age=1382400; Path=/; SameSite=Lax; Secure',
    );
  });

  it('keeps the cookie 400 days at most, as the browsers do', () => {
    const cookie = closingCookie('', DANGER, '2026-12-16');
    expect(cookie).toContain('annonces-fermees=danger-planches:2029-12-31;');
    expect(cookie).toContain(`Max-Age=${400 * 86_400};`);
  });

  it('deletes the cookie when it keeps nothing', () => {
    expect(closingCookie('', { code: 'passee', end: '2026-12-01' }, '2026-12-16')).toBe(
      'annonces-fermees=; Max-Age=0; Path=/; SameSite=Lax; Secure',
    );
  });

  it('reads one cookie among the others', () => {
    expect(cookieValue('theme=dark; annonces-fermees=a:2027-01-01', 'annonces-fermees')).toBe(
      'a:2027-01-01',
    );
    expect(cookieValue('theme=dark', 'annonces-fermees')).toBeUndefined();
  });
});

describe('isPathWithoutAnnouncements (ANN-04)', () => {
  it('shows no banner on the legal pages and the account', () => {
    expect(isPathWithoutAnnouncements('/mentions-legales')).toBe(true);
    expect(isPathWithoutAnnouncements('/confidentialite')).toBe(true);
    expect(isPathWithoutAnnouncements('/conditions-photos')).toBe(true);
    expect(isPathWithoutAnnouncements('/compte/reponses')).toBe(true);
    expect(isPathWithoutAnnouncements('/connexion')).toBe(true);
    expect(isPathWithoutAnnouncements('/')).toBe(false);
    expect(isPathWithoutAnnouncements('/caissons-amenagement')).toBe(false);
    expect(isPathWithoutAnnouncements('/comptes-rendus')).toBe(false);
  });

  it('shows no banner on the translated privacy pages either', () => {
    expect(isPathWithoutAnnouncements('/en/privacy')).toBe(true);
    expect(isPathWithoutAnnouncements('/de/datenschutz')).toBe(true);
    expect(isPathWithoutAnnouncements('/en')).toBe(false);
  });
});

describe('inLanguage (ANN-07)', () => {
  const translated: AnnouncementItem = {
    ...DANGER,
    action: { label: 'En savoir plus', path: '/guides-pratiques/caissons-amenagement' },
    translations: {
      en: {
        title: null,
        text: 'An English text.',
        action: { label: 'Learn more', path: '/en/storage-boxes' },
      },
    },
  };

  it('keeps the French announcements as they are', () => {
    expect(inLanguage([translated, NEWS], 'fr')).toEqual([translated, NEWS]);
  });

  it('takes the translation of the language, and drops the announcements without it', () => {
    const [item, ...others] = inLanguage([translated, NEWS], 'en');
    expect(others).toEqual([]);
    expect(item?.code).toBe('danger-planches');
    expect(item?.text).toBe('An English text.');
    expect(item?.action).toEqual({ label: 'Learn more', path: '/en/storage-boxes' });
    expect(inLanguage([translated], 'de')).toEqual([]);
  });
});

describe('todayInParis (ANN-03)', () => {
  it('reads the day in Paris, past midnight there while it is still the day before in UTC', () => {
    expect(todayInParis(new Date('2026-12-14T23:30:00Z'))).toBe('2026-12-15');
    expect(todayInParis(new Date('2026-07-14T21:59:00Z'))).toBe('2026-07-14');
  });
});
