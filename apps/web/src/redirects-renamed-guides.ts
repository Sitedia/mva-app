/**
 * DEC-291: the guides whose address changed, each to its new address. Read by `next.config.ts` with the articles
 * withdrawn by DEC-242, one permanent 301 redirection per address (and per former prefix /articles/ and
 * /retours-experience/), so that the links already shared and indexed land on the new page in a single hop.
 */
// One redirection per line, kept so by Prettier.
// prettier-ignore
export const RENAMED_GUIDES: { source: string; destination: string }[] = [
  { source: '/guides-pratiques/comment-bien-dormir-dans-sa-voiture', destination: '/guides-pratiques/dormir-dans-sa-voiture' },
];
