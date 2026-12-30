/**
 * PAGE-15, DEC-437: a remark plugin that turns a paragraph written as a table (`| a | b |`, then `|---|---|`, then its
 * rows) into a `<table>`. CommonMark has no table; the links of a cell stay links.
 */
type TableNode = {
  type: string;
  value?: string;
  data?: { hName?: string; hProperties?: { scope?: string } };
  children?: TableNode[];
};

const SEPARATOR_CELL = /^:?-+:?$/;

/** A text cut at its bars and at its line breaks, each of them a piece of its own. */
function piecesOf(node: TableNode): TableNode[] {
  if (node.type !== 'text') return [node];
  const pieces = (node.value ?? '').split(/(\r?\n|\|)/).filter(piece => piece !== '');
  return pieces.map(piece => {
    if (piece === '|') return { type: 'bar' };
    return /^\r?\n$/.test(piece) ? { type: 'lineBreak' } : { type: 'text', value: piece };
  });
}

/** The nodes of each cell of each line: only the bars and the line breaks of the text itself cut. */
function linesOf(paragraph: TableNode): TableNode[][][] {
  const lines: TableNode[][][] = [[[]]];
  const pieces = (paragraph.children ?? []).flatMap(node => piecesOf(node));
  for (const piece of pieces) {
    if (piece.type === 'bar') lines.at(-1)?.push([]);
    else if (piece.type === 'lineBreak') lines.push([[]]);
    else lines.at(-1)?.at(-1)?.push(piece);
  }
  return lines;
}

function isBlank(cell: TableNode[] | undefined): boolean {
  return (cell ?? []).every(node => node.type === 'text' && (node.value ?? '').trim() === '');
}

/** The cells between the first bar and the last, or null when the line isn't one of a table. */
function cellsOf(line: TableNode[][]): TableNode[][] | null {
  return line.length >= 3 && isBlank(line[0]) && isBlank(line.at(-1)) ? line.slice(1, -1) : null;
}

function isSeparator(cells: TableNode[][]): boolean {
  return cells.every(
    cell => cell.length === 1 && SEPARATOR_CELL.test((cell[0]?.value ?? '').trim()),
  );
}

function row(cells: TableNode[][], hName: 'th' | 'td'): TableNode {
  return {
    type: 'tableRow',
    data: { hName: 'tr' },
    children: cells.map(children => ({
      type: 'tableCell',
      data: { hName, ...(hName === 'th' && { hProperties: { scope: 'col' } }) },
      children,
    })),
  };
}

function tables(tree: TableNode): void {
  const paragraphs = (tree.children ?? []).filter(block => block.type === 'paragraph');
  for (const block of paragraphs) {
    const lines = linesOf(block).map(line => cellsOf(line));
    const [header, separator, ...body] = lines;
    if (!header || !separator || body.length === 0 || !isSeparator(separator)) continue;
    const isEven = lines.every(cells => cells?.length === header.length);
    if (!isEven) continue;
    block.type = 'chapterTable';
    block.data = { hName: 'table' };
    block.children = [
      { type: 'tableHead', data: { hName: 'thead' }, children: [row(header, 'th')] },
      {
        type: 'tableBody',
        data: { hName: 'tbody' },
        children: body.map(cells => row(cells ?? [], 'td')),
      },
    ];
  }
}

export function chapterTables() {
  return tables;
}
