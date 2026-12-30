/**
 * The command publish-translations and the queries list-translations and get-translation (DEC-299, TRANS-01 to
 * TRANS-07).
 */
import { describe, expect, it } from 'vitest';
import {
  getTranslationAnswer,
  ProblemError,
  type ComplianceRule,
  type PublishArticlesInput,
  type PublishTranslationsInput,
  type TranslationGlossary,
} from '@mva/shared';
import { warningInLanguage } from '../src/articles/in-language.js';
import { forgetComplianceRules } from '../src/firestore/compliance-rules.js';
import {
  CHAT_INSTRUCTIONS,
  CHAT_PROMPT_VERSION,
  languageInstructions,
} from '../src/knowledge/chat-prompt.js';
import * as getTranslation from '../src/operations/get-translation.js';
import * as ingestComplianceRules from '../src/operations/ingest-compliance-rules.js';
import * as listTranslations from '../src/operations/list-translations.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import * as publishTranslations from '../src/operations/publish-translations.js';
import { publication, rejectionOf } from './fixtures.js';

const caller = { actor: 'ADMINISTRATOR' as const };

type FrenchArticle = PublishArticlesInput['articles'][number];

function glossary(language: 'en' | 'de'): TranslationGlossary {
  return {
    language,
    stages: { dormir: language === 'en' ? 'Sleep' : 'Schlafen' },
    products: [],
    selections: [],
    rules: [{ code: 'par-sujet', warning: `Warning ${language}.` }],
  };
}

/** A French article translated: its slug and its title in the language. */
function translated(article: FrenchArticle, language: 'en' | 'de') {
  return {
    ...article,
    code: `${language}-${article.code}`,
    title: `${language.toUpperCase()} ${article.title}`,
    language,
    source: article.code,
    // A sheet of the same language, so that the answer shows a related item.
    related: [`${language}-${article.code}`],
  };
}

function translations(articles: FrenchArticle[], isForced = false): PublishTranslationsInput {
  return {
    format: 1,
    force: isForced,
    languages: (['en', 'de'] as const).map(language => ({
      ...glossary(language),
      articles: articles.map(article => translated(article, language)),
    })),
  };
}

async function publish(input: PublishTranslationsInput) {
  return publishTranslations.execute(publishTranslations.inputSchema.parse(input), caller);
}

function guides(): FrenchArticle[] {
  return publication().articles.filter(article => article.type === 'guide');
}

describe('publish-translations', () => {
  it('TRANS-01, TRANS-03: adds, changes and removes the sheets of every language', async () => {
    await publishArticles.execute(publishArticles.inputSchema.parse(publication()), caller);
    const sent = guides().slice(0, 3);
    const first = await publish(translations(sent));
    expect(first.added).toHaveLength(6);
    expect(first.added).toContain(`en:en-${sent[0]?.code}`);

    const second = await publish(translations(sent.slice(0, 2), true));
    expect(second).toMatchObject({ added: [], changed: [], unchanged: 4 });
    expect(second.removed).toHaveLength(2);

    const { items } = await listTranslations.execute({});
    expect(items).toHaveLength(4);
    expect(items[0]).toMatchObject({ language: 'en', source: sent[0]?.code });
  });

  it('TRANS-01: a renamed category writes its sheets again', async () => {
    const french = publication();
    await publishArticles.execute(publishArticles.inputSchema.parse(french), caller);
    const [sheet] = guides();
    if (!sheet) throw new Error('The fixture holds a guide.');
    await publish(translations([sheet]));
    const categories = french.categories.map(category =>
      category.code === sheet.category ? { ...category, name: 'Renamed' } : category,
    );
    await publishArticles.execute(
      publishArticles.inputSchema.parse({ ...french, categories }),
      caller,
    );
    const second = await publish(translations([sheet]));
    expect(second.changed).toHaveLength(2);
    const read = await getTranslation.execute({ language: 'en', code: `en-${sheet.code}` });
    expect(read).toMatchObject({ categoryName: 'Renamed' });
  });

  it('TRANS-04, DEC-396: lists one language; a language no longer sent leaves the list', async () => {
    await publishArticles.execute(publishArticles.inputSchema.parse(publication()), caller);
    const both = translations(guides().slice(0, 2), true);
    await publish(both);
    const german = await listTranslations.execute({ language: 'de' });
    expect(german.items.map(item => item.language)).toEqual(['de', 'de']);

    await publish({ ...both, languages: both.languages.slice(0, 1) });
    expect(await listTranslations.execute({ language: 'de' })).toEqual({ items: [] });
    const all = await listTranslations.execute({});
    expect(all.items).toHaveLength(2);
  });

  it('TRANS-03: refuses to remove more than a tenth without force, and an unknown format', async () => {
    const sent = guides();
    await publish(translations(sent, true));
    const fewer = translations(sent.slice(0, 2));
    const removal = await rejectionOf(publish(fewer));
    expect((removal as ProblemError).definition.code).toBe('TRANSLATION_REMOVAL_LIMIT_EXCEEDED');
    const format = await rejectionOf(publish({ ...translations(sent), format: 2 }));
    expect((format as ProblemError).definition.code).toBe('TRANSLATION_FORMAT_UNSUPPORTED');
  });
});

describe('get-translation', () => {
  it('TRANS-05, TRANS-06: a sheet in its language, its safety warnings in the language', async () => {
    const sent = publication();
    await publishArticles.execute(publishArticles.inputSchema.parse(sent), caller);
    const [first, second] = guides();
    if (!first || !second) throw new Error('The fixture has no two guides.');
    await publish(translations([first, second], true));
    const rule: ComplianceRule = {
      code: 'par-sujet',
      category: 'securite',
      rule: 'Ne jamais proposer une planche dans la voiture.',
      why: "Elle ne plie pas lors d'un choc.",
      warning: 'Mise en garde.',
      refs: [second.entities[0] ?? ''],
      topics: [first.entities[0] ?? ''],
    };
    await ingestComplianceRules.execute({ fingerprint: 'a1b2c3d4e5f6', rules: [rule] }, caller);
    forgetComplianceRules();

    const sheet = await getTranslation.execute({ language: 'en', code: `en-${first.code}` });
    // The page parses the answer with the strict schema: no field of the publication may leak into it.
    expect(getTranslationAnswer.safeParse(sheet).success).toBe(true);
    expect(sheet.related.map(item => item.code)).toEqual([`en-${first.code}`]);
    expect(sheet).toMatchObject({
      code: `en-${first.code}`,
      language: 'en',
      source: first.code,
      title: `EN ${first.title}`,
      testimonies: null,
      wall: [],
    });
    // PUB-30: a translation sent without a summary has none.
    expect(sheet.summary).toBeNull();
    expect(sheet.safety).toEqual([
      { rule: 'par-sujet', text: 'Warning en.', link: `/en/en-${second.code}` },
    ]);

    const state = translations([first, second], true);
    const summary = 'A window left ajar is enough.';
    await publish({
      ...state,
      languages: state.languages.map(language => ({
        ...language,
        articles: language.articles.map(article => ({ ...article, summary })),
      })),
    });
    expect(
      await getTranslation.execute({ language: 'en', code: `en-${first.code}` }),
    ).toMatchObject({ summary });

    const missing = await rejectionOf(getTranslation.execute({ language: 'de', code: 'absente' }));
    expect((missing as ProblemError).definition.code).toBe('TRANSLATION_NOT_FOUND');
  });
});

describe('in-language', () => {
  it('TRANS-06: a warning keeps its French text and loses its link when the language has neither', () => {
    const warning = { rule: 'autre', text: 'Mise en garde.', link: '/planche' };
    expect(warningInLanguage(warning, glossary('en'), new Map())).toEqual({
      rule: 'autre',
      text: 'Mise en garde.',
      link: null,
    });
  });

  it('TRANS-07: the instructions of another language leave the French ones and their version unchanged', () => {
    expect(languageInstructions('de')).toContain('allemand');
    expect(languageInstructions('en')).toContain('en France');
    expect(CHAT_INSTRUCTIONS).not.toContain('Langue du visiteur');
    expect(CHAT_PROMPT_VERSION).toMatch(/^[0-9a-f]{12}$/);
  });
});
