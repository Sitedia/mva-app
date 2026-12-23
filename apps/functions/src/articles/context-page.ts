/**
 * CHAT-11, CONV-02, DOC-14: the page under which a question is asked, read as its context: an article, else a document
 * of the base documentaire (DEC-270, DEC-273), as a title, a text in Markdown, an opener, and the entities it speaks of.
 */
import { readArticle } from '../firestore/articles.js';
import { entitiesOf, readDocument } from '../firestore/documents.js';
import { withoutVideoLinks } from './video-links.js';

export type ContextPage = {
  code: string;
  title: string;
  text: string;
  opener: string | null;
  entities: string[];
};

export async function readContextPage(code: string): Promise<ContextPage | null> {
  const article = await readArticle(code);
  if (article) {
    return {
      code: article.code,
      title: article.title,
      text: withoutVideoLinks(
        article.chapters.map(chapter => `## ${chapter.title}\n${chapter.content}`).join('\n\n'),
      ),
      opener: article.opener ?? null,
      entities: article.entities ?? [],
    };
  }
  const document = await readDocument('fr', code);
  if (!document) return null;
  return {
    code: document.code,
    title: document.name,
    text: document.sections
      .map(section => `## ${section.title}\n${section.content ?? listOf(section.items)}`)
      .join('\n\n'),
    opener: null,
    entities: entitiesOf(document),
  };
}

/** DEC-273: the section of a document published before the lessons is a list of items. */
function listOf(items: string[]): string {
  return items.map(item => `- ${item}`).join('\n');
}
