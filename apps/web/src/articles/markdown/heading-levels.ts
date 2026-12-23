/**
 * A remark plugin that shifts the headings of a text under the `<h1>` of its page (MD-01): its highest heading
 * becomes an `<h2>`, whatever level the author or the model wrote.
 */
export type MarkdownNode = {
  type: string;
  depth?: number;
  children?: MarkdownNode[];
};

function headingsOf(node: MarkdownNode): MarkdownNode[] {
  const own = node.type === 'heading' ? [node] : [];
  return [...own, ...(node.children ?? []).flatMap(child => headingsOf(child))];
}

function shiftHeadings(tree: MarkdownNode): void {
  const headings = headingsOf(tree);
  if (headings.length === 0) return;
  const highest = Math.min(...headings.map(heading => heading.depth ?? 1));
  for (const heading of headings) heading.depth = Math.min(6, (heading.depth ?? 1) - highest + 2);
}

export function headingLevels() {
  return shiftHeadings;
}
