/**
 * CHAT-10: whether a question holds data that identifies a person: an email address, a phone number, a postal
 * address, an IBAN, a card number, a social security number, a number plate, a date of birth, or a name given by
 * the reader. A city, an age, or a height doesn't identify a person on its own, and passes.
 */

/** A letter must not follow the word: `\b` doesn't know accented letters. */
const END_OF_WORD = '(?![\\p{L}\\d])';

const PATTERNS: RegExp[] = [
  /[\w.+-]+@[\w-]+\.[\w.-]+/u,
  /(?:\+33\s?|0033\s?|\b0)[1-9](?:[\s.-]?\d{2}){4}\b/u,
  /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}\b/iu,
  /\b[12][\s.]?\d{2}[\s.]?\d{2}[\s.]?(?:\d{2}|2[AB])[\s.]?\d{3}[\s.]?\d{3}(?:[\s.]?\d{2})?\b/iu,
  // A plate of the SIV, written with its dashes or without a space; « une 308 SW » is a car, not a plate.
  /\b[A-Z]{2}-\d{3}-[A-Z]{2}\b|\b[A-Z]{2}\d{3}[A-Z]{2}\b/iu,
  new RegExp(
    `\\b\\d{1,4}\\s?(?:bis|ter)?,?\\s+(?:rue|avenue|boulevard|bd|chemin|allée|allee|impasse|place|quai|route|lotissement|lieu-dit)${END_OF_WORD}`,
    'iu',
  ),
  /\bnée?\s+le\s+\d/iu,
  /\bje\s+m['’]appelle\b|\bmon\s+(?:nom|prénom)\s+(?:est|c['’]est)\b/iu,
];

const CARD_NUMBER = /\b(?:\d[ -]?){12,18}\d\b/gu;

export function hasPersonalData(text: string): boolean {
  if (PATTERNS.some(pattern => pattern.test(text))) return true;
  for (const match of text.matchAll(CARD_NUMBER)) {
    if (isLuhnValid(match[0].replaceAll(/[^0-9]/gu, ''))) return true;
  }
  return false;
}

/** A card number passes the Luhn check; most other long numbers don't. */
function isLuhnValid(digits: string): boolean {
  let sum = 0;
  for (const [index, character] of [...digits].toReversed().entries()) {
    const digit = Number(character) * (index % 2 === 1 ? 2 : 1);
    sum += digit > 9 ? digit - 9 : digit;
  }
  return sum % 10 === 0;
}
