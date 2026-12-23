/**
 * TILE-05, DEC-334: a sheet shows one tile of a kit or of a product where its text has several in a row, the first one,
 * so that the page doesn't read as a shop. The others stay in « Sources ».
 */
const COMMERCIAL_TILE = /^\[[^\]]*\]\((?:produit|kit):[a-z0-9-]+\)$/;

export function oneTilePerGroup(content: string): string {
  const kept: string[] = [];
  let isAfterTile = false;
  for (const line of content.split('\n')) {
    const text = line.trim();
    if (text === '') {
      kept.push(line);
      continue;
    }
    const isTile = COMMERCIAL_TILE.test(text);
    if (!(isTile && isAfterTile)) kept.push(line);
    isAfterTile = isTile;
  }
  return kept
    .join('\n')
    .replaceAll(/\n{3,}/g, '\n\n')
    .trimEnd();
}
