/**
 * The addresses under a section of the whole site in a full language (DEC-303), read from the segments that follow
 * the word of the section: `/en/knowledge/<code>`, `/en/knowledge/page/2`, `/en/knowledge/type/<kind>/page/2`,
 * `/en/road-trips/<code>`. A plain function, so that the catch-all route stays short.
 */

/** The page that the segments after `/knowledge` name: a document, or a page of the list (raw segments). */
export type KnowledgeRoute =
  { type: 'document'; code: string } | { type: 'list'; page?: string; kind?: string };

export function knowledgeRouteOf(rest: string[]): KnowledgeRoute | null {
  const [first = '', second = '', third, fourth = ''] = rest;
  if (rest.length === 1) return { type: 'document', code: first };
  if (first === 'page' && rest.length === 2) return { type: 'list', page: second };
  if (first === 'type' && rest.length === 2) return { type: 'list', kind: second };
  if (first === 'type' && third === 'page' && rest.length === 4) {
    return { type: 'list', kind: second, page: fourth };
  }
  return null;
}

/** The code after the word of a section (a road trip, a photo, a showroom), or null when anything else follows. */
export function detailCodeOf(rest: string[]): string | null {
  return rest.length === 1 ? (rest[0] ?? null) : null;
}
