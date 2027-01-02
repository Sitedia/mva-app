/**
 * The text of a chapter read by the chat or by another assistant, without what only the site renders: a YouTube video
 * cited by `[words](video:<id>?t=<seconds>)` keeps its words (VIDEO-10, DEC-366), and a box loses its marker
 * `[!TIP]`, `[!CAUTION]` (PAGE-10, DEC-412), `[!VIDEO]` (PAGE-12, DEC-420) or `[!OPINION]` (PAGE-16, DEC-458).
 */
const VIDEO_LINK = /\[([^[\]]*)\]\(video:[^)\s[]*\)/g;
const BOX_MARKER = /^> \[!(?:TIP|CAUTION|OPINION|VIDEO)\]\r?\n/gm;

export function plainChapter(text: string): string {
  return text.replaceAll(VIDEO_LINK, '$1').replaceAll(BOX_MARKER, '');
}
