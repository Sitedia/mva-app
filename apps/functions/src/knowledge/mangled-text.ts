/**
 * CHAT-36 (DEC-267): whether a text written by the model came back mangled. On 26 November 2026 the chat model returned
 * answers whose accented letters had lost their high bits: « à » as U+0000, « è » as U+0008, « é » as U+0009 (« si\0ge »,
 * « am\tnagement »). A control character other than a tab, a line feed, or a carriage return, or the replacement
 * character, never belongs to an answer: its draft is asked once more, then refused, never shown.
 */

// A tab, a line feed, and a carriage return may be legitimate in an answer; no other control character is.
const LEGITIMATE_CONTROLS = new Set([0x09, 0x0a, 0x0d]);
const FIRST_PRINTABLE = 0x20;
const DELETE = 0x7f;
const REPLACEMENT_CHARACTER = 0xff_fd;

function isMangledCharacter(character: string): boolean {
  const code = character.codePointAt(0) ?? FIRST_PRINTABLE;
  const isControl = code < FIRST_PRINTABLE || code === DELETE;
  return (isControl && !LEGITIMATE_CONTROLS.has(code)) || code === REPLACEMENT_CHARACTER;
}

export function hasMangledText(texts: string[]): boolean {
  return texts.some(text => [...text].some(character => isMangledCharacter(character)));
}
