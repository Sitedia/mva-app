/**
 * SITE-07: no text of the site is still a placeholder between brackets, as « [Votre avis en une phrase.] », in any
 * language. AFF-03: the footer carries the sentence of the Amazon Associates programme word for word (DEC-204).
 */
import { FOREIGN_LANGUAGES, FULL_LANGUAGES, LANGUAGES } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messagesOf } from './all';
import { authorMessagesOf } from './author';
import { travelMessagesOf } from './travels';
import { messages } from './fr';

function textsOf(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(item => textsOf(item));
  if (value && typeof value === 'object')
    return Object.values(value).flatMap(item => textsOf(item));
  return [];
}

describe('messages', () => {
  it('SITE-07: holds no placeholder between brackets, in any language (a Markdown link is not one)', () => {
    for (const language of LANGUAGES) {
      const texts = textsOf(messagesOf(language));
      expect(texts.filter(text => /\[[^\]]*\](?!\()/.test(text))).toEqual([]);
    }
  });

  it('DEC-299: each translation says that the French privacy notice is authoritative, and has its own slugs', () => {
    for (const language of FOREIGN_LANGUAGES) {
      const translated = messagesOf(language);
      expect(translated.privacy.translationNotice).not.toBe('');
      expect(translated.footer.inFrench).not.toBe('');
      expect(Object.values(translated.slugs)).not.toContain('');
    }
  });
});

describe('full languages (DEC-303)', () => {
  it('have a word for each section of the whole site, and their own texts of the travels', () => {
    for (const language of FULL_LANGUAGES) {
      const { slugs } = messagesOf(language);
      for (const section of ['knowledge', 'roadtrips', 'photos', 'vehicles', 'gear'] as const) {
        expect(slugs[section]).toBeTruthy();
      }
      expect(travelMessagesOf(language).roadtrips.title).not.toBe(
        travelMessagesOf('fr').roadtrips.title,
      );
    }
  });
});

describe('the pages of the author (AUTH-01, DEC-380)', () => {
  it('say the same in every language: the same parts, a description of 160 characters at most', () => {
    const french = authorMessagesOf('fr');
    for (const language of LANGUAGES) {
      const texts = authorMessagesOf(language);
      expect(textsOf(texts)).toHaveLength(textsOf(french).length);
      for (const page of ['architect', 'services', 'partners', 'contact'] as const) {
        expect(texts[page].metaDescription.length).toBeLessThanOrEqual(160);
      }
    }
  });
});

describe('vehicles', () => {
  it('SEO-09: the title of /vehicules fits in 60 characters and its description in 160, in every language', () => {
    for (const language of LANGUAGES) {
      const { vehicles } = messagesOf(language);
      expect(vehicles.metaTitle.length).toBeLessThanOrEqual(60);
      expect(vehicles.description.length).toBeLessThanOrEqual(160);
    }
  });
});

describe('footer', () => {
  it('AFF-03: carries the sentence of the Amazon Associates programme word for word', () => {
    expect(messages.footer.amazonDisclosure).toBe(
      'En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.',
    );
  });
});

describe('safetySign', () => {
  it('PAGE-08: defines the title and the five rules in every language', () => {
    for (const language of LANGUAGES) {
      const { safetySign } = messagesOf(language);
      expect(safetySign.title).toBeTruthy();
      expect(safetySign.more).toBeTruthy();
      expect(Object.values(safetySign.rules)).toHaveLength(5);
      for (const rule of Object.values(safetySign.rules)) {
        expect(rule).toBeTruthy();
      }
    }
    for (const language of FOREIGN_LANGUAGES) {
      expect(messagesOf(language).safetySign.title).not.toBe(messages.safetySign.title);
    }
  });
});
