/**
 * SEO-10, DEC-376: the address of the Markdown version of a page, its own followed by `.md`, and the page that such an
 * address names: a sheet, a vehicle sheet, or a lesson, in each language; no other page has one.
 */
import {
  isForeignLanguage,
  isFullLanguage,
  STUDY_PREFIX,
  type ContentLanguage,
  type Language,
} from '@mva/shared';
import { sectionOf, staticPageOf } from '@/languages/language-paths';
import { PATHS } from '@/navigation/paths';

const MARKDOWN = 'text/markdown';

/** The route that writes the Markdown versions, and the header by which the proxy says how one was asked for. */
export const MARKDOWN_ROUTE = '/markdown';
export const MARKDOWN_VIA_HEADER = 'x-markdown-via';

export type MarkdownTarget =
  | { kind: 'sheet'; language: Language; code: string }
  | { kind: 'document'; language: ContentLanguage; code: string };

export function markdownPath(path: string): string {
  return `${path}.md`;
}

/** The `<link rel="alternate" type="text/markdown">` of a page, for its metadata. */
export function markdownAlternate(path: string): { types: Record<string, string> } {
  return { types: { [MARKDOWN]: markdownPath(path) } };
}

/** The page of a path (without `.md`) that has a Markdown version, or null; whether it exists is known by its read. */
export function markdownTargetOf(path: string): MarkdownTarget | null {
  const [first = '', second, third, ...others] = path.split('/').slice(1);
  if (!second || others.length > 0) return null;
  if (third === undefined) {
    if (`/${first}` === PATHS.articles) return { kind: 'sheet', language: 'fr', code: second };
    if (`/${first}` === PATHS.documents) return { kind: 'document', language: 'fr', code: second };
    if (`/${first}` === PATHS.studies) {
      return { kind: 'document', language: 'fr', code: `${STUDY_PREFIX}${second}` };
    }
    const isSheet =
      isForeignLanguage(first) && !staticPageOf(first, second) && !sectionOf(first, second);
    return isSheet ? { kind: 'sheet', language: first, code: second } : null;
  }
  return third && isFullLanguage(first) && sectionOf(first, second) === 'knowledge'
    ? { kind: 'document', language: first, code: third }
    : null;
}

/**
 * Whether a request asks for Markdown before HTML: `text/markdown` named in `Accept`, before any `text/html`. A browser
 * and Googlebot never name it.
 */
export function shouldAnswerMarkdown(accept: string | null): boolean {
  const types = (accept ?? '').split(',').map(type => type.split(';', 1)[0]?.trim().toLowerCase());
  const markdown = types.indexOf(MARKDOWN);
  const html = types.indexOf('text/html');
  return markdown !== -1 && (html === -1 || markdown < html);
}
