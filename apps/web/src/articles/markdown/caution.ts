/**
 * PAGE-07: a text that opens with the quotation `> [!CAUTION]` warns about the photo of its page: the box of that
 * warning, shown over the first heading, and the rest of the text.
 */
const CAUTION = /^\s*> \[!CAUTION\]\r?\n((?:>.*(?:\r?\n|$))+)/;

export function splitCaution(text: string): { caution: string | null; rest: string } {
  const [quotation, lines] = CAUTION.exec(text) ?? [];
  if (quotation === undefined || lines === undefined) return { caution: null, rest: text };
  return {
    caution: lines.replaceAll(/^> ?/gm, '').trim(),
    rest: text.slice(quotation.length).trimStart(),
  };
}
