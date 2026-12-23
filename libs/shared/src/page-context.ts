/**
 * PUB-29, DEC-376: what the corpus knows of the topic of a page and the page doesn't say, for its Markdown version read by
 * the AI assistants: only what another page of the site already shows. In French; a translated page has none.
 */
import { z } from 'zod';

export const pageContext = z.strictObject({
  /** Markdown under headings of level 3: the rules with their reasons, the sourced measures, the notions. */
  knowledge: z.string().max(40_000),
  /** A list of Markdown: the terms of the page that the corpus defines. */
  lexicon: z.string().max(10_000),
});
export type PageContext = z.infer<typeof pageContext>;

/** The context of a published page; none from an older corpus. */
export const pageContextField = { context: pageContext.nullable().default(null) };
/** Whether a read answers the context too: the HTML pages never ask for it, so that they stay light. */
export const contextRequest = z.boolean().optional();
