/**
 * The addresses written as text in the sources of an article (MD-13), split out so that they become links.
 */

export type TextPart = { text: string; url?: string };

const ADDRESS = /https?:\/\/[^\s<>()]+[^\s<>().,;:!?]/g;

export function addressParts(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(ADDRESS)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ text: match[0], url: match[0] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
