/**
 * SEC-39: the text of the model links only to the site: a path, or the card of a kit or of a product. Any other link
 * (another site, an email address, a video) keeps its words and loses its address, so that a question written to make
 * Léo recommend a link never shows one.
 */
const MARKDOWN_LINK = /!?\[([^\]]*)\]\(\s*<?([^)\s>]*)>?[^)]*\)/g;
const SITE_TARGET = /^(?:\/(?![/\\])|kit:|produit:)/;
// The definition of a link of reference (`[1]: https://…`), and the addresses that Markdown links by itself.
const LINK_DEFINITION = /^ {0,3}\[[^\]]+\]:.*$/gm;
const BARE_ADDRESS = /<?\b(?:https?:\/\/|mailto:|www\.)[^\s<>)]*>?/gi;

export function withSiteLinks(text: string): string {
  return text
    .replaceAll(LINK_DEFINITION, '')
    .replaceAll(MARKDOWN_LINK, (link, words: string, target: string) =>
      SITE_TARGET.test(target) && !link.startsWith('!') ? link : words,
    )
    .replaceAll(BARE_ADDRESS, '')
    .trim();
}
