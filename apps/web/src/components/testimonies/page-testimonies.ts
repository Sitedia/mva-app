/**
 * The testimonies of the panel « Témoignages » of a sheet (DEC-250) and of a lesson (DOC-12), the same in the HTML page
 * and in its Markdown version (SEO-10).
 */
import type {
  ContentLanguage,
  GetArticleAnswer,
  GetDocumentAnswer,
  GetTestimonyTopicAnswer,
} from '@mva/shared';
import type { Testimony } from '@/components/chat/answer-details';
import type { DocumentLinks } from '@/components/documents/document-chapters';
import { sheetPath, type SheetSlugs } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import type { Messages } from '@/messages/fr';
import { withCountry } from './with-country';

/**
 * DEC-250: the testimonies of the panel « Témoignages »: those that the chapters quote (lived experiences
 * of the author and testimonies of other travellers), then the other testimonies of the sheet of its topic, each with
 * its caution (MD-15).
 */
export function articleTestimonies(
  article: GetArticleAnswer,
  topic: GetTestimonyTopicAnswer | null,
  messages: Messages,
  language: ContentLanguage,
  slugs: SheetSlugs,
): Testimony[] {
  const quoted = article.chapters
    .flatMap(chapter => chapter.blocks)
    .flatMap((block): Testimony[] => {
      if (block.type === 'experience') {
        return [{ author: messages.site.author, content: block.text, url: null }];
      }
      if (block.type !== 'testimony') return [];
      const caution = block.caution
        ? {
            text: messages.article.caution(block.caution.subject),
            href: sheetPath(language, block.caution.slug, slugs),
          }
        : null;
      return [{ author: block.author, content: block.content, url: block.url, caution }];
    });
  const texts = quoted.map(testimony => testimony.content);
  // DEC-226: a quote may be an extract of whole sentences, so a testimony that contains it is left out too.
  const others = (topic?.testimonies ?? [])
    .filter(testimony => texts.every(extract => !testimony.content.includes(extract)))
    .map((testimony): Testimony => ({
      author: testimony.own
        ? messages.site.author
        : withCountry(testimony.author, testimony.country),
      content: testimony.content,
      url: testimony.own ? null : (testimony.url ?? null),
      caution: testimony.caution
        ? {
            text: messages.article.caution(testimony.caution.subject),
            href: sheetPath(language, testimony.caution.article, slugs),
          }
        : null,
    }));
  return [...quoted, ...others];
}

/** DOC-12: the testimonies of a lesson, each with its source and its caution (MD-15). */
export function lessonTestimonies(document: GetDocumentAnswer, links: DocumentLinks): Testimony[] {
  const { site, article } = messagesOf(links.language);
  return document.testimonies.map(testimony => ({
    author: testimony.own ? site.author : withCountry(testimony.author, testimony.country),
    content: testimony.content,
    url: testimony.own ? null : (testimony.url ?? null),
    caution: testimony.caution
      ? {
          text: article.caution(testimony.caution.subject),
          href: sheetPath(links.language, testimony.caution.article, links.slugs),
        }
      : null,
  }));
}
