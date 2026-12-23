/**
 * DOC-12, DEC-334: the text of a document of the base documentaire as the chapters of an article, each under its
 * heading: its sections (the prose chapters of a lesson, DEC-273, else lists), then the products not yet tiled in its
 * text, as tiles. Its testimonies, for the panel « Témoignages » of a lesson, or whole on a page of testimonies or of
 * lived experiences (DEC-287).
 */
import type { ArticleChapter, ContentLanguage, GetDocumentAnswer, QuoteBlock } from '@mva/shared';
import { sheetPath, type SheetSlugs } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { documentPath } from '@/navigation/paths';
import { withCountry } from '@/components/testimonies/with-country';

/** DEC-303: the language of the page, and the translated slugs of its sheets (none in French). */
export type DocumentLinks = {
  language: ContentLanguage;
  slugs: SheetSlugs;
  /** DEC-325: the linked documents without a page in the language: their links lead to the French page. */
  untranslated: string[];
};

export function linkedDocumentPath(
  code: string,
  { language, untranslated }: DocumentLinks,
): string {
  return documentPath(code, untranslated.includes(code) ? 'fr' : language);
}

export function hrefOf(
  link: { kind: 'document' | 'article'; code: string },
  links: DocumentLinks,
): string {
  return link.kind === 'document'
    ? linkedDocumentPath(link.code, links)
    : sheetPath(links.language, link.code, links.slugs);
}

/** A line of the corpus as Markdown text: its few marks of Markdown are kept as plain characters. */
function plain(line: string): string {
  return line.replaceAll(/([\\*_[\]`#<>])/g, '\\$1');
}

function list(lines: string[]): string {
  return lines.map(line => `- ${line}`).join('\n');
}

/**
 * DEC-287: the testimonies of a page of testimonies or of lived experiences as quotes
 * (MD-11, MD-14, MD-15): the lived experience of the author signed with his name, the testimony of another traveller
 * with its caution.
 */
export function testimonyBlocks(document: GetDocumentAnswer): QuoteBlock[] {
  return document.testimonies.map((testimony): QuoteBlock => {
    if (testimony.own) return { type: 'experience', text: testimony.content };
    return {
      type: 'testimony',
      author: withCountry(testimony.author, testimony.country),
      source: testimony.source ?? '',
      url: testimony.url ?? '',
      content: testimony.content,
      ...(testimony.caution && {
        caution: { subject: testimony.caution.subject, slug: testimony.caution.article },
      }),
    };
  });
}

/** DEC-273: the codes of the products already shown as tiles in the text of the sections. */
function tiledProducts(document: GetDocumentAnswer): Set<string> {
  const contents = document.sections.map(section => section.content ?? '').join('\n');
  return new Set([...contents.matchAll(/\(produit:([a-z0-9-]+)\)/g)].map(match => match[1] ?? ''));
}

/** DOC-12: the text of the document as the chapters of an article, each under its heading. */
export function documentChapters(
  document: GetDocumentAnswer,
  language: ContentLanguage,
): ArticleChapter[] {
  const chapters: Pick<ArticleChapter, 'title' | 'content' | 'chip'>[] = document.sections.map(
    section => ({
      title: section.title,
      // DEC-273: the chapter of a lesson is Markdown written by the corpus, its product tiles included.
      content: section.content ?? list(section.items.map(item => plain(item))),
      // CONV-11, DEC-270: the question of the section, asked to Léo by a click.
      chip: section.chip ?? null,
    }),
  );
  // DEC-273: a product already tiled in the text of a lesson isn't shown twice.
  const tiled = tiledProducts(document);
  const untiled = document.products.filter(product => !tiled.has(product.code));
  if (untiled.length > 0) {
    // TILE-01: a link alone on its line is a tile.
    const tiles = untiled.map(product => `[${plain(product.name)}](produit:${product.code})`);
    chapters.push({
      title: messagesOf(language).documents.products,
      content: tiles.join('\n\n'),
      chip: null,
    });
  }
  return chapters.map((chapter, index) => ({
    id: `section-${index + 1}`,
    ...chapter,
    blocks: [],
  }));
}
