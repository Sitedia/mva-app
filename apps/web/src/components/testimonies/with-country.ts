/**
 * TESTI-14 (DEC-324): the name of a traveller whose testimony was told abroad, followed by the country, « Genya (Japon) »,
 * so that a practice of another country never reads as a practice of France.
 */
export function withCountry(author: string, country: string | null | undefined): string {
  return country ? `${author} (${country})` : author;
}
