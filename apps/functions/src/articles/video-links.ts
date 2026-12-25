/**
 * VIDEO-10, DEC-366: a chapter may cite a YouTube video by `[words](video:<id>?t=<seconds>)`, a link that only the site
 * renders. The text of a chapter read by the chat or by another assistant keeps its words, never the link.
 */
const VIDEO_LINK = /\[([^[\]]*)\]\(video:[^)\s[]*\)/g;

export function withoutVideoLinks(text: string): string {
  return text.replaceAll(VIDEO_LINK, '$1');
}
