/**
 * PAGE-10, DEC-412: a remark plugin that turns a quotation that starts with `[!TIP]` or `[!CAUTION]` into a box of the
 * chapter, an `<aside>`: what a conversion does well, or what nobody should copy (a note). The marker is never shown.
 * PAGE-16, DEC-458: `[!OPINION]` makes the box of the opinion of the author, which shows his photo.
 * PAGE-12, DEC-420: `[!VIDEO]` makes the card of a video, a `<section>`: its link, what it shows, then its good points
 * (its first list) and what isn't recommended (its second list).
 */
type TextNode = {
  type: string;
  value?: string;
  data?: { hName?: string; hProperties?: { role?: string; className?: string } };
  children?: TextNode[];
};

const MARKER = /^\[!(TIP|CAUTION|OPINION|VIDEO)\](?:\r?\n|$)/;

const LIST_CLASSES = ['good-points', 'bad-points'];

/** Names the two lists of the card of a video, in their order. */
function classLists(card: TextNode): void {
  const lists = (card.children ?? []).filter(child => child.type === 'list');
  for (const [index, className] of LIST_CLASSES.entries()) {
    const list = lists[index];
    if (list) list.data = { hProperties: { className } };
  }
}

function boxes(tree: TextNode): void {
  const quotations = (tree.children ?? []).filter(block => block.type === 'blockquote');
  for (const block of quotations) {
    const opening = block.children?.[0];
    const words = opening?.children?.[0];
    const marker = MARKER.exec(words?.value ?? '');
    if (!opening || !words || !marker) continue;
    words.value = words.value?.slice(marker[0].length) ?? '';
    // A marker alone on its line before a list leaves an empty paragraph.
    if (words.value === '' && opening.children?.length === 1) block.children?.shift();
    if (marker[1] === 'VIDEO') {
      classLists(block);
      block.data = { hName: 'section' };
      continue;
    }
    block.data = {
      hName: 'aside',
      ...(marker[1] === 'CAUTION' && { hProperties: { role: 'note' } }),
      ...(marker[1] === 'OPINION' && { hProperties: { className: 'opinion' } }),
    };
  }
}

export function chapterBoxes() {
  return boxes;
}
