/**
 * The closing question of a message of the conversation under an article (CONV-03, DEC-231).
 */
/**
 * CONV-03: the closing question of a message, its last paragraph when it ends with « ? », shown after the tiles, so
 * that the message ends with it; the whole text stays the body when the last paragraph is no question.
 */
export function splitQuestion(text: string): { body: string; question: string | null } {
  const paragraphs = text.trim().split(/\n\s*\n/);
  const last = paragraphs.at(-1)?.trim() ?? '';
  return paragraphs.length < 2 || !last.endsWith('?')
    ? { body: text, question: null }
    : { body: paragraphs.slice(0, -1).join('\n\n'), question: last };
}
