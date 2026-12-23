/**
 * A random order that a seed decides: the same seed always gives the same order, so that a page keeps its draw within
 * an hour (the wall of an article, GART-05; the lessons of « Continuer la lecture », DOC-18).
 */

/** The seed of the hour in UTC, « 2026-11-20T14 »: a draw made from it changes once an hour. */
export function hourOf(now: Date): string {
  return now.toISOString().slice(0, 13);
}

/** A copy of the items in a random order (Fisher-Yates). */
export function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const swapped = result[index] as T;
    result[index] = result[other] as T;
    result[other] = swapped;
  }
  return result;
}

// The modulus and the multiplier of the generator of Park and Miller.
const MODULUS = 2_147_483_647;
const MULTIPLIER = 16_807;

/** Numbers between 0 and 1 drawn from a seed (Park and Miller): the same seed always draws the same numbers. */
export function randomOf(seedText: string): () => number {
  let seed = 0;
  for (const character of seedText) seed = (seed * 31 + (character.codePointAt(0) ?? 0)) % MODULUS;
  if (seed === 0) seed = 1;
  return () => {
    seed = (seed * MULTIPLIER) % MODULUS;
    return seed / MODULUS;
  };
}
