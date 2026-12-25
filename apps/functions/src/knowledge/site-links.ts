/**
 * SEC-39: the text of the model links only to the site: a path, or the card of a kit or of a product. Any other link
 * (another site, an email address, a video) keeps its words and loses its address, so that a question written to make
 * Léo recommend a link never shows one.
 */
const SITE_TARGET = /^(?:\/(?![/\\])|kit:|produit:)/;
// The definition of a link of reference (`[1]: https://…`), and the addresses that Markdown links by itself.
const LINK_DEFINITION = /^ {0,3}\[[^\]]+\]:.*$/gm;
const BARE_ADDRESS = /<?\b(?:https?:\/\/|mailto:|www\.)[^\s<>)]*>?/gi;

export function withSiteLinks(text: string): string {
  return withoutOtherLinks(text.replaceAll(LINK_DEFINITION, ''))
    .replaceAll(BARE_ADDRESS, '')
    .trim();
}

/** The Markdown links of a text, read in one pass: a link of the site stays, any other one keeps its words only. */
function withoutOtherLinks(text: string): string {
  let result = '';
  let from = 0;
  for (;;) {
    const middle = text.indexOf('](', from);
    const end = middle === -1 ? -1 : text.indexOf(')', middle);
    if (end === -1) return result + text.slice(from);
    const before = text.slice(from, middle);
    const start = before.lastIndexOf('[');
    if (start === -1) {
      // Its words were read with a link inside it (the image of a link): its address goes with them.
      result += before;
      from = end + 1;
      continue;
    }
    const isImage = before.charAt(start - 1) === '!';
    const isKept = !isImage && SITE_TARGET.test(targetOf(text.slice(middle + 2, end)));
    const words = isKept ? text.slice(from + start, end + 1) : before.slice(start + 1);
    result += before.slice(0, isImage ? start - 1 : start) + words;
    from = end + 1;
  }
}

/** The address between the brackets of a link, without its `<…>` nor its title. */
function targetOf(inside: string): string {
  const address = inside.trimStart();
  return (address.startsWith('<') ? address.slice(1) : address).split(/[\s>]/, 1)[0] ?? '';
}
