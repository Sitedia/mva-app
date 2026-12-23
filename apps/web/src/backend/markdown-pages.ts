/**
 * SEO-10: the reads of the Markdown version of a page, those of the HTML page and its context (PUB-29).
 */
import 'server-only';
import { isSlugOf, type Language } from '@mva/shared';
import { articleTestimonies, lessonTestimonies } from '@/components/testimonies/page-testimonies';
import { translationPath } from '@/languages/language-paths';
import { LANGUAGE_NAMES, contentLanguageOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { articlePath, documentPath } from '@/navigation/paths';
import { contentPaths, sheetPaths, type LanguagePaths } from '@/seo/alternates';
import { documentMarkdown, sheetMarkdown } from '@/seo/markdown-page';
import { markdownPath, type MarkdownTarget } from '@/seo/markdown-path';
import { readSettings } from '@/settings/settings';
import { getArticle } from './articles';
import { getDocument } from './documents';
import { readSheetOfFormerLesson } from './former-lessons';
import { readShops } from './shops';
import { getTestimonyTopic } from './testimonies';
import { getTranslation, listTranslations, readSheetSlugs } from './translations';

/** The file, or the address of the one that took its page over; null for a page without a Markdown version. */
export type MarkdownAnswer = { text: string } | { movedTo: string } | null;

export async function readMarkdownPage(target: MarkdownTarget): Promise<MarkdownAnswer> {
  return target.kind === 'sheet'
    ? readSheet(target.language, target.code)
    : readDocument(target.language, target.code);
}

function otherLanguages(paths: LanguagePaths, own: Language) {
  return Object.entries(paths)
    .filter(([language]) => language !== own)
    .map(([language, path]) => ({ text: LANGUAGE_NAMES[language as Language], href: path }));
}

async function readSheet(language: Language, code: string): Promise<MarkdownAnswer> {
  const translation = language === 'fr' ? null : await getTranslation(language, code);
  const article = language === 'fr' ? await getArticle(code, true) : translation;
  if (article?.type !== 'guide') return null;
  const content = contentLanguageOf(language);
  const messages = messagesOf(language);
  const [topic, slugs, translations, shops] = await Promise.all([
    article.testimonies ? getTestimonyTopic(article.testimonies.code, content) : null,
    readSheetSlugs(content),
    listTranslations(),
    readShops(),
  ]);
  const text = sheetMarkdown(article, {
    siteUrl: readSettings().siteUrl,
    path: language === 'fr' ? articlePath(code) : translationPath(language, code),
    language,
    shops,
    testimonies: articleTestimonies(article, topic, messages, content, slugs),
    moreTestimonies: topic?.more
      ? [{ text: messages.article.moreTestimonies, href: documentPath(topic.more, content) }]
      : [],
    sheetHref: sheet => (language === 'fr' ? articlePath(sheet) : translationPath(language, sheet)),
    languages: otherLanguages(
      sheetPaths(translation?.source ?? article.code, translations),
      language,
    ),
  });
  return { text };
}

async function readDocument(
  language: ReturnType<typeof contentLanguageOf>,
  code: string,
): Promise<MarkdownAnswer> {
  const document = await getDocument(code, language, true);
  // DEC-384: the address of the document in another language, without reading the list of the sheets.
  if (document && document.code !== code && isSlugOf(document, code)) {
    return { movedTo: markdownPath(documentPath(document.code, language)) };
  }
  if (document?.code !== code) {
    // DEC-374, DEC-277: the same successors as the ones of the address of the page.
    const sheet = await readSheetOfFormerLesson(code, language);
    if (sheet) return { movedTo: markdownPath(sheet) };
    if (document) return { movedTo: markdownPath(documentPath(document.code, language)) };
    return null;
  }
  if (document.kind === 'video') return null;
  const [slugs, shops] = await Promise.all([readSheetSlugs(language), readShops()]);
  const links = { language, slugs, untranslated: document.untranslatedLinks };
  const paths = contentPaths(
    other => documentPath(document.slugs[other] ?? document.code, other),
    other => document.languages.includes(other),
  );
  const text = documentMarkdown(document, {
    siteUrl: readSettings().siteUrl,
    links,
    shops,
    testimonies: lessonTestimonies(document, links),
    languages: otherLanguages(paths, language),
  });
  return { text };
}
