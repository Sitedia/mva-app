/**
 * A text without the characters of its end that match a pattern, one after the other: in one pass, where the same
 * regular expression anchored to the end starts again at each character of a long run (SonarQube S8786).
 */
export function withoutEnd(text: string, character: RegExp): string {
  let end = text.length;
  while (end > 0 && character.test(text.charAt(end - 1))) end -= 1;
  return text.slice(0, end);
}
