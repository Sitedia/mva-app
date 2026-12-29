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

/**
 * DEC-433: the translated sheets whose address changed. The sheet of the Peugeot 206 no longer covers the 206 SW, which
 * has its own sheet, but two of its addresses still named it.
 */
// prettier-ignore
export const RENAMED_TRANSLATIONS: { source: string; destination: string }[] = [
  { source: '/en/sleeping-in-a-peugeot-206-sw-bed-length-setup', destination: '/en/sleeping-in-a-peugeot-206' },
  { source: '/nl/slapen-in-een-peugeot-206-sw', destination: '/nl/slapen-in-een-peugeot-206' },
];
