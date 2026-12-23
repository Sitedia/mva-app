/**
 * LLM-01: a text without the tags of a prompt, so that it can't close its own and pass for instructions. A tag written
 * inside another (`</ques</question>tion>`) appears once the inner one is removed: the text is read until none is left.
 */
export function withoutTags(text: string, tags: RegExp): string {
  let current = text;
  for (;;) {
    const next = current.replaceAll(tags, '');
    if (next === current) return current;
    current = next;
  }
}
