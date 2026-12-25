/**
 * The translations of the numbered sheets (DEC-299, TRANS-01 to TRANS-08): the command publish-translations of the
 * corpus, and the queries of the site that read them.
 */
import { z } from 'zod';
import { articleItem, getArticleAnswer, publishedArticle } from './articles';
import { kebabCode } from './codes';
import { foreignLanguage } from './languages';

/** TRANS-01: a translated sheet, in the form of a French article, with its language and its French sheet. */
export const publishedTranslation = publishedArticle.extend({
  language: foreignLanguage,
  source: kebabCode,
});
export type PublishedTranslation = z.infer<typeof publishedTranslation>;

const stageName = z.string().min(1).max(40);

const glossaryProduct = z.strictObject({
  code: kebabCode,
  label: z.string().min(1).max(80).nullable(),
  phrase: z.string().min(1).max(300).nullable(),
});

const selectionName = z.string().min(1).max(200);
const glossarySelection = z.strictObject({ code: kebabCode, name: selectionName });

const ruleWarning = z.string().min(1).max(500);
const glossaryRule = z.strictObject({ code: kebabCode, warning: ruleWarning });

/** TRANS-02: what the pages and the chat show in the language besides the sheets. */
export const translationGlossary = z.strictObject({
  language: foreignLanguage,
  stages: z.record(kebabCode, stageName),
  products: z.array(glossaryProduct).max(1000),
  selections: z.array(glossarySelection).max(100),
  rules: z.array(glossaryRule).max(500),
});
export type TranslationGlossary = z.infer<typeof translationGlossary>;

const translatedArticles = z.array(publishedTranslation).max(200);
const languagePublication = translationGlossary.extend({ articles: translatedArticles });

export const publishTranslationsInput = z.strictObject({
  format: z.number().int(),
  force: z.boolean().default(false),
  languages: z.array(languagePublication).max(10),
});
export type PublishTranslationsInput = z.infer<typeof publishTranslationsInput>;

export type PublishTranslationsAnswer = {
  added: string[];
  changed: string[];
  removed: string[];
  unchanged: number;
};

/** TRANS-04: the item of a translated sheet, with its language and its French sheet. */
export const translationItem = articleItem.extend({
  language: foreignLanguage,
  source: z.string(),
});
export type TranslationItem = z.infer<typeof translationItem>;

/** DEC-396: one language, or every language without it. */
export const listTranslationsInput = z.strictObject({ language: foreignLanguage.optional() });
export type ListTranslationsInput = z.infer<typeof listTranslationsInput>;

/** TRANS-04: the translated sheets, for the lists, the hreflang links and the sitemaps. */
export const listTranslationsAnswer = z.object({ items: z.array(translationItem) });
export type ListTranslationsAnswer = z.infer<typeof listTranslationsAnswer>;

export const getTranslationInput = z.strictObject({ language: foreignLanguage, code: kebabCode });
export type GetTranslationInput = z.infer<typeof getTranslationInput>;

/** TRANS-05: a translated sheet, in the form of get-article. */
export const getTranslationAnswer = getArticleAnswer.extend({
  language: foreignLanguage,
  source: z.string(),
});
export type GetTranslationAnswer = z.infer<typeof getTranslationAnswer>;
