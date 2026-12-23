/**
 * A remark plugin that turns the quotation (`> ...`) right after a photo at 360 degrees into an `<aside>` (PANO-03): it
 * names what the photo shows, and quotes nobody.
 */
import { panoramaNameOf } from './links';

type BlockNode = {
  type: string;
  url?: string;
  data?: { hName?: string };
  children?: BlockNode[];
};

function isPanorama(node: BlockNode | undefined): boolean {
  const [link, ...others] = node?.children ?? [];
  return link?.type === 'link' && others.length === 0 && panoramaNameOf(link.url ?? '') !== null;
}

function nameNotes(tree: BlockNode): void {
  const blocks = tree.children ?? [];
  for (const [index, block] of blocks.entries()) {
    if (block.type === 'blockquote' && isPanorama(blocks[index - 1])) {
      block.data = { hName: 'aside' };
    }
  }
}

export function panoramaNotes() {
  return nameNotes;
}
