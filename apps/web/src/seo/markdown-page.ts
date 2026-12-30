/**
 * The Markdown version of a sheet, of a vehicle sheet, or of a lesson (SEO-10, DEC-376), for the AI assistants: the text
 * of the page whole, then what the corpus knows of its topic and another page of the site already shows (PUB-29). Plain
 * functions: the same inputs as the HTML page, already read.
 */
import type {
  ArticleChapter,
  GetArticleAnswer,
  GetDocumentAnswer,
  Language,
  LayoutCheck,
  PageContext,
  ProductLinkItem,
  SelectionItem,
  Shop,
  VehicleSizes,
} from '@mva/shared';
import {
  kitCodeOf,
  panoramaNameOf,
  photoNameOf,
  productCodeOf,
  resolveLink,
  videoOf,
} from '@/articles/markdown/links';
import { oneTilePerGroup } from '@/articles/one-tile-per-group';
import { AFFILIATE_RELATION, relationOf } from '@/articles/shops';
import { numberedTitle } from '@/articles/sheets';
import {
  checkText,
  discouragedWords,
  layoutAnswer,
  layoutBudget,
  layoutName,
  layoutText,
  orderedChecks,
  withBedSafety,
} from '@/articles/bed-layouts';
import { discouragedLayouts, shownLayouts } from '@/articles/shown-layouts';
import {
  blocksOf,
  cellNotes,
  sizeLines,
  sizeText,
  sourcesOf,
  type SizeLine,
  sourcesText,
} from '@/articles/vehicle-sizes';
import type { Testimony } from '@/components/chat/answer-details';
import {
  documentChapters,
  hrefOf,
  linkedDocumentPath,
  type DocumentLinks,
} from '@/components/documents/document-chapters';
import { warningPath } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import type { Messages } from '@/messages/fr';
import { documentPath } from '@/navigation/paths';
import { localDate } from '@/text/dates';
import { siteRules } from './markdown-rules';

/** Beyond it, the testimonies out of the text are cut, then the lexicon: many agents cut what they read. */
const MAX_CHARACTERS = 30_000;

type Link = { text: string; href: string };

type MarkdownPage = {
  siteUrl: string;
  path: string;
  language: Language;
  title: string;
  updatedOn: string;
  reviewedOn: string | null;
  description: string;
  /** The short answer: the goal of a lesson, the summary of a sheet (PUB-30). */
  goal: string | null;
  chapters: Pick<ArticleChapter, 'title' | 'content' | 'chip'>[];
  products: ProductLinkItem[];
  kits: SelectionItem[];
  /** AFF-02: the shops, whose affiliate links say so. */
  shops: Shop[];
  sizes: VehicleSizes | null;
  /** The model of a vehicle sheet, over the column of its sizes. */
  car?: string | null;
  safety: GetArticleAnswer['safety'];
  testimonies: Testimony[];
  /** The pages that show every testimony of the topic. */
  moreTestimonies: Link[];
  /** A page made of its testimonies shows them all. */
  hasAllTestimonies: boolean;
  sources: string[];
  context: PageContext | null;
  previous: Link | null;
  next: Link | null;
  related: Link[];
  /** The same page in the other languages. */
  languages: Link[];
};

/** What the reads of a page give besides the page itself. */
export type SheetReads = {
  siteUrl: string;
  path: string;
  language: Language;
  shops: Shop[];
  testimonies: Testimony[];
  moreTestimonies: Link[];
  /** The path of a neighbour in the language of the page. */
  sheetHref: (code: string) => string;
  languages: Link[];
};

export function sheetMarkdown(article: GetArticleAnswer, reads: SheetReads): string {
  const { sheetHref, ...shared } = reads;
  const neighbour = (sheet: GetArticleAnswer['previous']): Link | null =>
    sheet && { text: sheet.title, href: sheetHref(sheet.code) };
  return pageMarkdown({
    ...shared,
    title: numberedTitle(article.title, article.order),
    updatedOn: article.updatedOn,
    reviewedOn: reads.language === 'fr' ? article.reviewedOn : null,
    description: article.description,
    goal: article.summary,
    chapters: article.chapters.map(chapter => ({
      ...chapter,
      content: oneTilePerGroup(chapter.content),
    })),
    products: article.productLinks,
    kits: article.selections,
    sizes: article.vehicleSizes,
    car: article.label,
    safety: withBedSafety(article.safety, article.vehicleSizes, messagesOf(reads.language)),
    hasAllTestimonies: false,
    sources: article.sources,
    context: article.context,
    previous: neighbour(article.previous),
    next: neighbour(article.next),
    related: [],
  });
}

export type DocumentReads = {
  siteUrl: string;
  links: DocumentLinks;
  shops: Shop[];
  testimonies: Testimony[];
  languages: Link[];
};

export function documentMarkdown(document: GetDocumentAnswer, reads: DocumentReads): string {
  const { links, siteUrl, shops, testimonies, languages } = reads;
  const { language } = links;
  const text = messagesOf(language).documents;
  return pageMarkdown({
    siteUrl,
    path: documentPath(document.code, language),
    language,
    title: document.name,
    updatedOn: document.updatedOn,
    reviewedOn: language === 'fr' ? document.reviewedOn : null,
    description: document.description,
    goal: document.goal,
    chapters: documentChapters(document, language),
    products: document.products,
    kits: document.fallbackKit ? [document.fallbackKit] : [],
    shops,
    sizes: null,
    safety: document.safety,
    testimonies,
    moreTestimonies: document.themeLinks.map(link => ({
      text: text.themeLink(link.name, link.count),
      href: linkedDocumentPath(link.code, links),
    })),
    hasAllTestimonies: document.kind !== 'lecon',
    sources: document.sources,
    context: document.context,
    previous: document.previous && {
      text: document.previous.name,
      href: hrefOf(document.previous, links),
    },
    next: { text: document.next.name, href: hrefOf(document.next, links) },
    related: document.related.map(link => ({ text: link.name, href: hrefOf(link, links) })),
    languages,
  });
}

function pageMarkdown(page: MarkdownPage): string {
  const messages = messagesOf(page.language);
  const testimonies = page.testimonies.map(testimony =>
    testimonyLine(testimony, page.siteUrl, messages),
  );
  const more = page.moreTestimonies.map(link => `- ${linkText(link, page.siteUrl)}`);
  const lexicon = page.context?.lexicon ?? '';
  const fixed = [
    head(page, messages),
    siteRules(page.siteUrl, page.language),
    body(page, messages),
  ].join('\n\n');
  const last = [context(page, messages), further(page, messages)];
  // The room left for what may be cut: the testimonies first, then the lexicon.
  let room = MAX_CHARACTERS - lengthOf([fixed, ...last]);
  const hasLexicon = lexicon !== '' && lexicon.length < room;
  if (hasLexicon) room -= lexicon.length;
  const shown = page.hasAllTestimonies ? testimonies : fitting(testimonies, room);
  const lines = [...shown, ...more];
  const parts = [
    fixed,
    lines.length > 0 && section(messages.answerDetails.testimonies, lines.join('\n')),
    page.sources.length > 0 &&
      section(
        messages.answerDetails.sourcesTitle,
        page.sources.map(source => `- ${source}`).join('\n'),
      ),
    notice(messages),
    ...last,
    hasLexicon && `### ${messages.markdown.lexicon}\n\n${lexicon}`,
  ];
  // The lexicon belongs to the context: after « Contexte de la base », before the last links.
  const [furtherPart, lexiconPart] = parts.splice(-2);
  return `${[...parts, lexiconPart, furtherPart].filter(Boolean).join('\n\n')}\n`;
}

/** The title, the address, the dates, the author, the scope, and the short answer. */
function head(page: MarkdownPage, messages: Messages): string {
  const { markdown, site } = messages;
  const date = (day: string) => localDate(day, site.locale);
  return [
    `# ${page.title}`,
    [
      `- ${markdown.address}${page.siteUrl}${page.path}`,
      `- ${messages.article.updated(date(page.updatedOn))}`,
      ...(page.reviewedOn ? [`- ${markdown.reviewed(site.author, date(page.reviewedOn))}`] : []),
      `- ${markdown.author(site.author)}`,
      `- ${markdown.scope}`,
    ].join('\n'),
    page.description,
    page.goal && quotation(page.goal),
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** Each line of a text behind its mark, the empty lines between its paragraphs too. */
function quotation(text: string): string {
  return text
    .split('\n')
    .map(line => `> ${line}`.trimEnd())
    .join('\n');
}

/** The chapters, the table of the sizes after the first one, and the warnings of « Sécurité ». */
function body(page: MarkdownPage, messages: Messages): string {
  const [first, ...others] = page.chapters.map(chapter =>
    section(chapter.title, textOf(chapter.content, page, messages)),
  );
  const kit = page.kits[0];
  const isTiled = page.chapters.some(chapter => chapter.content.includes('](kit:'));
  return [
    first,
    // DOC-17: the list of the gear of the author, when the text shows no product.
    kit && !isTiled && page.products.length === 0 && productLine(kit, page.shops, messages),
    page.sizes && sizesTable(page.sizes, page.car ?? page.title, messages),
    ...others,
    page.safety.length > 0 &&
      section(
        messages.safety.plain,
        page.safety
          .map(({ text, link }) =>
            link
              ? `- ${text} (${linkText({ text: messages.safety.more, href: warningPath(link) }, page.siteUrl)})`
              : `- ${text}`,
          )
          .join('\n'),
      ),
  ]
    .filter(Boolean)
    .join('\n\n');
}

function context(page: MarkdownPage, messages: Messages): string {
  if (!page.context) return '';
  const { knowledge } = page.context;
  const text = [
    messages.markdown.contextIntro,
    knowledge && absoluteLinks(knowledge, page.siteUrl),
  ];
  return section(messages.markdown.context, text.filter(Boolean).join('\n\n'));
}

function further(page: MarkdownPage, messages: Messages): string {
  const { markdown, documents } = messages;
  const link = (item: Link) => linkText(item, page.siteUrl);
  const questions = page.chapters.flatMap(chapter => chapter.chip ?? []);
  const lines = [
    page.previous && `- ${markdown.previous}${link(page.previous)}`,
    page.next && `- ${markdown.next}${link(page.next)}`,
    page.related.length > 0 &&
      `- ${markdown.label(documents.related)}${page.related.map(item => link(item)).join(', ')}`,
    questions.length > 0 && `- ${markdown.questions}${questions.join(' ')}`,
    page.languages.length > 0 &&
      `- ${markdown.languages}${page.languages.map(item => link(item)).join(', ')}`,
  ].filter(Boolean);
  return lines.length > 0 ? section(markdown.further, lines.join('\n')) : '';
}

function notice({ articleNotice }: Messages): string {
  return [`*${articleNotice.title}.*`, articleNotice.text, articleNotice.translated]
    .filter(Boolean)
    .join(' ');
}

function tableRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`;
}

/** DEC-373, DEC-419: the beds that fit, each with its sizes; the table of the car, its sources; then how to measure. */
function sizesTable(sizes: VehicleSizes, car: string, messages: Messages): string {
  const text = messages.vehicleSizes;
  const layouts = shownLayouts(blocksOf(sizes).layouts);
  const beds = layouts.map(({ layout }) => {
    const checks = orderedChecks(layout)
      .map(check => `- ${checkText(check, messages)}${namesOf(check, messages)}`)
      .join('\n');
    const facts = [layoutAnswer(layout, messages), layoutBudget(layout, messages)];
    const answer = [layoutText(layout, messages), facts.filter(Boolean).join('. ')];
    // DEC-432: a heading that names the car, for an agent that reads this part alone.
    const heading = `#### ${messages.vehicleSizes.layouts.criterion(car, layoutName(layout, messages))}`;
    return [heading, ...answer, checks].filter(Boolean).join('\n\n');
  });
  const discouraged = discouragedLayouts(blocksOf(sizes).layouts).map(bed => {
    const words = discouragedWords(bed, { hasOther: beds.length > 0, messages });
    const heading = `#### ${text.layouts.criterion(car, words.name)}`;
    return [heading, `${words.short}. ${words.why} ${words.instead}`].join('\n\n');
  });
  const isEmpty = beds.length === 0 && discouraged.length === 0;
  const intro = [
    (beds.length > 0 || isEmpty) && `### ${text.layouts.title}`,
    isEmpty && text.layouts.none,
  ];
  const warned =
    discouraged.length > 0 ? [`### ${text.layouts.discouraged.title}`, ...discouraged] : [];
  const lines = sizeLines(sizes, { text, car });
  const sources = sourcesOf(lines);
  const table = lines.length > 0 && [
    `**${text.title(car)}**`,
    markdownTable(lines, messages),
    sources.length > 0 && sourcesText(sources, text),
  ];
  const steps = text.measureSteps.map((step, index) => `${index + 1}. ${step}`).join('\n');
  // DEC-419: only for a car whose sheet shows no bed that fits.
  const guide = layouts.length > 0 ? [] : [`**${text.measureTitle}**`, text.measureIntro, steps];
  return [...intro, ...beds, ...warned, ...(table || []), ...guide].filter(Boolean).join('\n\n');
}

/** Who measured a size: « (Source : Citroën) ». */
function namesOf({ sources }: LayoutCheck, { vehicleSizes }: Messages): string {
  const names = [...new Set(sources.map(({ name }) => name))];
  return names.length > 0 ? ` (${sourcesText(names, vehicleSizes)})` : '';
}

function markdownTable(lines: SizeLine[], messages: Messages): string {
  const text = messages.vehicleSizes;
  const rows = lines.map(({ size, values }) => {
    const cells = values.map(({ cell, of }) => {
      const notes = [of, cellNotes(cell, text)].filter(Boolean).join(', ');
      const value = sizeText(cell, messages.site.locale, text.range);
      return notes ? `${value} (${notes})` : value;
    });
    return tableRow([text.sizes[size], cells.join(' ; ')]);
  });
  return [tableRow([text.size, text.measure]), tableRow(['---', '---']), ...rows].join('\n');
}

const LINK = /\[([^[\]]*)\]\(([^)\s[]+)\)/g;
const LONE_LINK = /^\[([^\]]*)\]\(([^)\s]+)\)$/;

/** The text of a chapter: its tiles become lines, its links whole addresses. */
function textOf(content: string, page: MarkdownPage, messages: Messages): string {
  return content
    .split('\n')
    .map(line => {
      const [, words, url] = LONE_LINK.exec(line.trim()) ?? [];
      return words !== undefined && url
        ? tileLine(words, url, page, messages)
        : line.replaceAll(LINK, (_, text: string, href: string) => inline(text, href, page));
    })
    .join('\n');
}

function tileLine(words: string, url: string, page: MarkdownPage, messages: Messages): string {
  const sold = soldBy(url, page);
  if (sold) return productLine(sold, page.shops, messages);
  if (panoramaNameOf(url)) {
    return `${messages.markdown.panorama}${words} (${page.siteUrl}${page.path})`;
  }
  if (photoNameOf(url)) return `${messages.markdown.photo}${words}`;
  return inline(words, url, page);
}

/** A link of a sentence; a product that the page doesn't know, or an address that isn't allowed, keeps its words. */
function inline(words: string, url: string, page: MarkdownPage): string {
  const video = videoOf(url);
  if (video) {
    const start = video.start > 0 ? `&t=${video.start}s` : '';
    return `[${words}](https://www.youtube.com/watch?v=${video.id}${start})`;
  }
  const tile = productCodeOf(url) ?? kitCodeOf(url) ?? panoramaNameOf(url) ?? photoNameOf(url);
  const href = tile ? soldBy(url, page)?.url : resolveLink(url);
  return href ? linkText({ text: words, href }, page.siteUrl) : words;
}

type Sold = Pick<SelectionItem, 'name' | 'shop' | 'url'>;

function soldBy(url: string, page: MarkdownPage): Sold | undefined {
  const product = productCodeOf(url);
  if (product) return page.products.find(item => item.code === product);
  const kit = kitCodeOf(url);
  return kit ? page.kits.find(item => item.code === kit) : undefined;
}

/** AFF-01: a product or a list, with the notice of its shop. */
function productLine({ name, shop, url }: Sold, shops: Shop[], messages: Messages): string {
  const isPartner = url !== null && relationOf(url, shops) === AFFILIATE_RELATION;
  return [
    `${messages.markdown.product}${name} (${shop})`,
    url,
    isPartner && `(${messages.product.partner})`,
  ]
    .filter(Boolean)
    .join(' ');
}

function testimonyLine(testimony: Testimony, siteUrl: string, messages: Messages): string {
  const source = testimony.url ? ` (${testimony.url})` : '';
  const caution = testimony.caution
    ? ` ${linkText({ text: testimony.caution.text, href: testimony.caution.href }, siteUrl)}`
    : '';
  const who = messages.markdown.label(`${testimony.author}${source}`);
  return `- ${who}${testimony.content.replaceAll(/\s+/g, ' ')}${caution}`;
}

function absoluteLinks(text: string, siteUrl: string): string {
  return text.replaceAll('](/', () => `](${siteUrl}/`);
}

function linkText({ text, href }: Link, siteUrl: string): string {
  return `[${text}](${href.startsWith('/') ? siteUrl : ''}${href})`;
}

function section(title: string, text: string): string {
  return `## ${title}\n\n${text}`;
}

function lengthOf(parts: string[]): number {
  return parts.reduce((sum, part) => sum + part.length, 0);
}

/** The first lines that fit in the room left, whole. */
function fitting(lines: string[], room: number): string[] {
  let left = room;
  return lines.filter(line => (left -= line.length) >= 0);
}
