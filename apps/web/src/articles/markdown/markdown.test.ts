import { describe, expect, it } from 'vitest';
import { addressParts } from './addresses';
import { chapterBoxes } from './boxes';
import { splitCaution } from './caution';
import { slugOf } from './chapters';
import {
  isTileOnlyLink,
  kitCodeOf,
  panoramaNameOf,
  photoNameOf,
  productCodeOf,
  resolveLink,
  isYouTubeLink,
  videoOf,
} from './links';
import { panoramaNotes } from './panorama-notes';
import { chapterTables } from './tables';

describe('isYouTubeLink (DEC-440)', () => {
  it('knows a link to YouTube, and no other', () => {
    expect(isYouTubeLink('https://www.youtube.com/watch?v=AAstKFN3Lp4')).toBe(true);
    expect(isYouTubeLink('https://youtu.be/AAstKFN3Lp4')).toBe(true);
    expect(isYouTubeLink('https://www.youtube.com.example.org/')).toBe(false);
    expect(isYouTubeLink('/choisir-matelas')).toBe(false);
  });
});

describe('resolveLink (MD-01, MD-10)', () => {
  it('leads a path of one code to its article', () => {
    expect(resolveLink('/choisir-matelas')).toBe('/guides-pratiques/choisir-matelas');
    expect(resolveLink('/choisir-matelas#duvet')).toBe('/guides-pratiques/choisir-matelas#duvet');
  });

  it('keeps static site paths as-is instead of prefixing /guides-pratiques/', () => {
    expect(resolveLink('/application-chatgpt')).toBe('/application-chatgpt');
    expect(resolveLink('/mentions-legales#editeur')).toBe('/mentions-legales#editeur');
    expect(resolveLink('/confidentialite')).toBe('/confidentialite');
  });

  it('keeps https, mailto, and the other paths', () => {
    expect(resolveLink('https://www.legifrance.gouv.fr/')).toBe('https://www.legifrance.gouv.fr/');
    expect(resolveLink('mailto:a@b.fr')).toBe('mailto:a@b.fr');
    expect(resolveLink('/guides-pratiques/x/y')).toBe('/guides-pratiques/x/y');
  });

  it('drops another scheme', () => {
    expect(resolveLink('javascript:alert(1)')).toBe('');
    expect(resolveLink('http://example.com')).toBe('');
  });

  it('SEL-06: keeps the link of a product of the text, and reads its code', () => {
    expect(resolveLink('produit:seau-pliant')).toBe('produit:seau-pliant');
    expect(productCodeOf('produit:seau-pliant')).toBe('seau-pliant');
    expect(resolveLink('produit:Seau pliant')).toBe('');
    expect(productCodeOf('/seau-pliant')).toBeNull();
  });

  it('TILE-01: keeps the link of a kit of the text, and reads its code', () => {
    expect(resolveLink('kit:selection-cuisine-sans-gaz')).toBe('kit:selection-cuisine-sans-gaz');
    expect(kitCodeOf('kit:selection-cuisine-sans-gaz')).toBe('selection-cuisine-sans-gaz');
    expect(resolveLink('kit:Cuisine sans gaz')).toBe('');
    expect(kitCodeOf('produit:seau-pliant')).toBeNull();
  });

  it('PANO-01: keeps the link of a photo at 360 degrees, and reads its name', () => {
    expect(resolveLink('panorama:duster-amenage-360')).toBe('panorama:duster-amenage-360');
    expect(panoramaNameOf('panorama:duster-amenage-360')).toBe('duster-amenage-360');
    expect(resolveLink('panorama:../secret')).toBe('');
    expect(panoramaNameOf('kit:selection-cuisine')).toBeNull();
  });

  it('PHOTO-04: keeps the link of a photo of the author, a tile alone on its line', () => {
    expect(resolveLink('photo:puycelsi-parking')).toBe('photo:puycelsi-parking');
    expect(photoNameOf('photo:puycelsi-parking')).toBe('puycelsi-parking');
    expect(resolveLink('photo:../secret')).toBe('');
    expect(isTileOnlyLink('photo:puycelsi-parking')).toBe(true);
  });

  it('VIDEO-10: keeps the link of a video cited in the text, and reads its identifier and its moment', () => {
    expect(resolveLink('video:Or6_82bx_qc?t=156')).toBe('video:Or6_82bx_qc?t=156');
    expect(videoOf('video:Or6_82bx_qc?t=156')).toEqual({ id: 'Or6_82bx_qc', start: 156 });
    expect(videoOf('video:Or6_82bx_qc')).toEqual({ id: 'Or6_82bx_qc', start: 0 });
    expect(resolveLink('video:too-short?t=1')).toBe('');
    expect(resolveLink('video:Or6_82bx_qc?t=1.5')).toBe('');
    expect(resolveLink('video:Or6_82bx_qc&autoplay=1')).toBe('');
    expect(videoOf('panorama:duster')).toBeNull();
  });

  it('VIDEO-10: inside a sentence, a link to a kit, a panorama, or a video shows only its words', () => {
    expect(isTileOnlyLink('video:Or6_82bx_qc?t=156')).toBe(true);
    expect(isTileOnlyLink('kit:selection-cuisine')).toBe(true);
    expect(isTileOnlyLink('panorama:duster')).toBe(true);
    expect(isTileOnlyLink('produit:seau-pliant')).toBe(false);
    expect(isTileOnlyLink('/dormir-dans-sa-voiture')).toBe(false);
  });
});

function linkBlock(url: string) {
  return { type: 'paragraph', children: [{ type: 'link', url }] };
}

describe('panoramaNotes (PANO-03)', () => {
  it('makes a box of the quotation that follows a photo at 360 degrees, and of no other', () => {
    const named: { type: string; data?: { hName?: string } } = { type: 'blockquote' };
    const plain: typeof named = { type: 'blockquote' };
    panoramaNotes()({
      type: 'root',
      children: [linkBlock('panorama:duster'), named, linkBlock('/dormir-dans-sa-voiture'), plain],
    });
    expect(named.data?.hName).toBe('aside');
    expect(plain.data).toBeUndefined();
  });
});

describe('chapterBoxes (PAGE-10)', () => {
  type Node = Parameters<ReturnType<typeof chapterBoxes>>[0];
  const text = (value: string): Node => ({ type: 'text', value });
  const quotation = (...children: Node[]): Node => ({
    type: 'blockquote',
    children: [
      { type: 'paragraph', children },
      { type: 'list', children: [] },
    ],
  });

  it('names the box of the strengths, and the one of the warnings as a note, without their markers', () => {
    const tree = {
      type: 'root',
      children: [
        quotation(text('[!TIP]\n'), { type: 'strong', children: [text('Les atouts')] }),
        quotation(text('[!CAUTION]')),
        quotation(text('Une citation')),
      ],
    };
    chapterBoxes()(tree);
    expect(tree.children).toEqual([
      {
        ...quotation(text(''), { type: 'strong', children: [text('Les atouts')] }),
        data: { hName: 'aside' },
      },
      {
        type: 'blockquote',
        children: [{ type: 'list', children: [] }],
        data: { hName: 'aside', hProperties: { role: 'note' } },
      },
      quotation(text('Une citation')),
    ]);
  });

  it('names the box of the opinion of the author (PAGE-16)', () => {
    const tree = { type: 'root', children: [quotation(text('[!OPINION]\n'), text('Mon avis'))] };
    chapterBoxes()(tree);
    expect(tree.children).toEqual([
      {
        ...quotation(text(''), text('Mon avis')),
        data: { hName: 'aside', hProperties: { className: 'opinion' } },
      },
    ]);
  });

  it('makes the card of a video, with its good points and its bad ones (PAGE-12)', () => {
    const list = { type: 'list', children: [] };
    const tree = {
      type: 'root',
      children: [
        {
          ...quotation(text('[!VIDEO]\nUn lit')),
          children: [
            { type: 'paragraph', children: [text('[!VIDEO]\nUn lit')] },
            { ...list },
            { ...list },
          ],
        },
      ],
    };
    chapterBoxes()(tree);
    expect(tree.children).toEqual([
      {
        type: 'blockquote',
        children: [
          { type: 'paragraph', children: [text('Un lit')] },
          { ...list, data: { hProperties: { className: 'good-points' } } },
          { ...list, data: { hProperties: { className: 'bad-points' } } },
        ],
        data: { hName: 'section' },
      },
    ]);
  });
});

type InlineNode = { type: string; value?: string; children?: InlineNode[] };

function paragraph(...children: InlineNode[]) {
  return { type: 'root', children: [{ type: 'paragraph', children }] };
}

describe('chapterTables (PAGE-15)', () => {
  it('turns lines cut by bars into a table, and keeps the link of a cell', () => {
    const link = { type: 'link', children: [{ type: 'text', value: 'Pont' }] };
    const tree = paragraph(
      { type: 'text', value: '| Creux | Remède |\n|---|---|\n| Pieds | ' },
      link,
      { type: 'text', value: ' |\n| Coffre | Mousse |' },
    );
    chapterTables()(tree);
    const [table] = tree.children as { data?: object; children: { children: object[] }[] }[];
    expect(table?.data).toEqual({ hName: 'table' });
    expect(table?.children[0]?.children).toHaveLength(1);
    expect(table?.children[1]?.children).toHaveLength(2);
    expect(JSON.stringify(table)).toContain(JSON.stringify(link));
    expect(JSON.stringify(table)).not.toContain('---');
  });

  it('leaves a sentence with a bar, and a table whose rows are uneven, as they are', () => {
    for (const value of ['Avec | ou sans', '| a | b |\n|---|---|\n| seul |']) {
      const tree = paragraph({ type: 'text', value });
      const before = structuredClone(tree);
      chapterTables()(tree);
      expect(tree).toEqual(before);
    }
  });
});

describe('splitCaution (PAGE-07)', () => {
  it('takes the warning that opens a text, and leaves the rest', () => {
    const text =
      '> [!CAUTION]\n> **Les erreurs :**\n>\n> - Des planches\n\nLe texte.\n\n> Une citation';
    expect(splitCaution(text)).toEqual({
      caution: '**Les erreurs :**\n\n- Des planches',
      rest: 'Le texte.\n\n> Une citation',
    });
  });

  it('leaves a text without a warning as it is', () => {
    expect(splitCaution('> Une citation\n\nLe texte.')).toEqual({
      caution: null,
      rest: '> Une citation\n\nLe texte.',
    });
  });
});

describe('slugOf', () => {
  it('writes the anchor of a heading without accents', () => {
    expect(slugOf('Grand froid et neige : moteur à l’arrêt')).toBe(
      'grand-froid-et-neige-moteur-a-l-arret',
    );
  });
});

describe('addressParts (MD-13)', () => {
  it('splits the addresses of a source out of its text, without the final punctuation', () => {
    expect(addressParts('Voir https://a.fr/b. Puis rien')).toEqual([
      { text: 'Voir ' },
      { text: 'https://a.fr/b', url: 'https://a.fr/b' },
      { text: '. Puis rien' },
    ]);
    expect(addressParts('Sans adresse')).toEqual([{ text: 'Sans adresse' }]);
  });
});
