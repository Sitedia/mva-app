/**
 * METH-05, DEC-375: what the structured data of a page say of its method, nothing more than the page shows: its main
 * notion (`about`), its other notions (`mentions`), its outside sources (`citation`), and the review of the author.
 */
import type { PageMethod } from '@mva/shared';
import { addressParts } from '@/articles/markdown/addresses';
import { withoutEnd } from '@/text/without-end';

export function methodData(method: PageMethod | null, sources: string[]): object {
  const [main, ...others] = (method?.notions ?? []).map(name => ({ '@type': 'Thing', name }));
  const citation = sources.flatMap(source => citationsOf(source));
  return {
    ...(main && { about: main }),
    ...(others.length > 0 && { mentions: others }),
    ...(citation.length > 0 && { citation }),
  };
}

/** The page itself, reviewed by the author; none for a page that he hasn't reviewed. */
export function reviewNodes(
  url: string,
  reviewedOn: string | null,
  author: { name: string; url: string },
): object[] {
  if (!reviewedOn) return [];
  return [
    {
      '@type': 'WebPage',
      url,
      lastReviewed: reviewedOn,
      reviewedBy: { '@type': 'Person', ...author },
    },
  ];
}

/** A source as the corpus writes it, « <name> : <address> »: one citation by address, none without an address. */
function citationsOf(source: string): object[] {
  const parts = addressParts(source);
  const name = withoutEnd(parts.find(part => !part.url)?.text ?? '', /[\s:(–—-]/u).trim();
  return parts
    .filter(part => part.url)
    .map(part => ({ '@type': 'CreativeWork', ...(name && { name }), url: part.url }));
}
