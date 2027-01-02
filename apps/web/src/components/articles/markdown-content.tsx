/**
 * Renders Markdown on the server (MD-01): CommonMark without raw HTML and without images, with links checked. The
 * text of a chapter of an article is light Markdown under its own heading; an answer of the chat or a legal page is
 * a whole text, whose headings are shifted under the `<h1>`. A link `produit:<code>` of a chapter opens the menu of
 * its product (SEL-06); without its product, its words stay plain text. A link alone in its paragraph, to an article,
 * to a kit (`kit:<code>`), or to a product, is a tile (TILE-01); links alone on lines that follow one another are tiles
 * one under the other (DEC-250); without its article or its kit, it stays a link, or its words. A link
 * `photo:<name>` alone is a photo of the author, its words as its caption (PHOTO-04); a link
 * `panorama:<name>` alone is a photo at 360 degrees (PANO-01), its words the name of the photo; the quotation after it
 * is the box of what it shows (PANO-03); a quotation that starts with `[!TIP]` or `[!CAUTION]` is a box too (PAGE-10), and one that starts with `[!OPINION]` is the opinion of the author, beside his photo (PAGE-16); lines cut by bars are a table (PAGE-15). A link `video:<id>?t=<seconds>` alone is a YouTube video that plays from that
 * moment, its words as its caption (VIDEO-10); inside a sentence, a kit, a panorama, or a video keeps only its words.
 */
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Image from 'next/image';
import { Fragment, type ReactNode } from 'react';
import Markdown, { type Components } from 'react-markdown';
import type {
  ArticleItem,
  ContentLanguage,
  PhotoItem,
  ProductLinkItem,
  RoadtripItem,
  SelectionItem,
  Shop,
} from '@mva/shared';
import author from '../../../brand/author-portrait.webp';
import { slugOf } from '@/articles/markdown/chapters';
import { chapterBoxes } from '@/articles/markdown/boxes';
import { headingLevels } from '@/articles/markdown/heading-levels';
import {
  isTileOnlyLink,
  isYouTubeLink,
  kitCodeOf,
  panoramaNameOf,
  photoNameOf,
  productCodeOf,
  resolveLink,
  videoOf,
} from '@/articles/markdown/links';
import { panoramaNotes } from '@/articles/markdown/panorama-notes';
import { chapterTables } from '@/articles/markdown/tables';
import { relationOf } from '@/articles/shops';
import { readShops } from '@/backend/shops';
import { Icon } from '@/components/layout/icon';
import { ProductMenu } from '@/components/selections/product-menu';
import { contentLanguageOf } from '@/languages/languages';
import { requestLanguage } from '@/messages/request';
import { articlePath, roadtripPath } from '@/navigation/paths';
import { photoOf } from '@/components/cards/card-items';
import { ArticleTile, KitTile, ProductTile, RoadtripTile } from './text-tile';
import { Panorama } from './panorama';
import { TextPhoto } from './text-photo';
import { TextVideo } from './text-video';
import { proseSx } from './prose';

type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: { href?: unknown };
  children?: HastNode[];
};

/** TILE-01: the articles, the kits, and the road trips that the tiles of a text may show. */
export type TextTiles = {
  articles: ArticleItem[];
  kits: SelectionItem[];
  roadtrips?: RoadtripItem[];
  /** DEC-245: the photos of the author that open the sheets of the article tiles, by name. */
  photos?: Map<string, PhotoItem>;
  /** PHOTO-04: the photos of the author that the text shows. */
  shown?: PhotoItem[];
  /** DEC-419: on the sheet of a car, the words of the link are the title of the tile of an article. */
  hasOwnTitles?: boolean;
};

type LoneLink = { href: string; text: string };

/**
 * The links of a paragraph made of links only (a link alone on its line, or several on lines that
 * follow one another, DEC-250), or null when the paragraph holds anything else.
 */
function loneLinksOf(node: HastNode | undefined): LoneLink[] | null {
  const children = (node?.children ?? []).filter(
    child => child.type !== 'text' || (child.value ?? '').trim() !== '',
  );
  if (children.length === 0) return null;
  const links = children.map(child =>
    child.tagName === 'a' && typeof child.properties?.href === 'string'
      ? { href: child.properties.href, text: textOf(child) }
      : null,
  );
  return links.every(link => link !== null) ? links : null;
}

function tileOf(
  { href, text }: LoneLink,
  tiles: TextTiles,
  shops: Shop[],
  productLinks: ProductLinkItem[],
  language: ContentLanguage,
): ReactNode {
  const panorama = panoramaNameOf(href);
  if (panorama) return <Panorama name={panorama} title={text} />;
  const name = photoNameOf(href);
  if (name) {
    const photo = tiles.shown?.find(candidate => candidate.name === name);
    // A photo that isn't published leaves nothing behind: its caption alone would say nothing.
    return photo ? <TextPhoto photo={photo} caption={text} /> : <Fragment />;
  }
  const video = videoOf(href);
  if (video) return <TextVideo video={video} caption={text} />;
  const productCode = productCodeOf(href);
  const product = productLinks.find(candidate => candidate.code === productCode);
  if (productCode) return product ? <ProductTile product={product} shops={shops} /> : null;
  const kitCode = kitCodeOf(href);
  const kit = kitCode ? tiles.kits.find(candidate => candidate.code === kitCode) : undefined;
  if (kit?.url) return <KitTile kit={kit} shops={shops} />;
  const article = tiles.articles.find(candidate => articlePath(candidate.code) === href);
  if (article)
    return (
      <ArticleTile
        article={article}
        photo={photoOf(article, tiles.photos)}
        {...(tiles.hasOwnTitles && { title: text })}
      />
    );
  const roadtrip = tiles.roadtrips?.find(
    candidate => roadtripPath(candidate.code, language) === href,
  );
  return roadtrip ? <RoadtripTile roadtrip={roadtrip} /> : null;
}

function textOf(node: HastNode | undefined): string {
  if (!node) return '';
  if (node.type === 'text') return node.value ?? '';
  return (node.children ?? []).map(child => textOf(child)).join('');
}

/** The components of the text; the `rel` of a link that leaves the site depends on its shop (AFF-01). */
function componentsOf(
  shops: Shop[],
  productLinks: ProductLinkItem[],
  tiles: TextTiles,
  language: ContentLanguage,
): Components {
  return {
    h2: ({ node, children }) => <h2 id={slugOf(textOf(node as HastNode))}>{children}</h2>,
    aside: ({ node: _node, className, children, ...properties }) => (
      <aside className={className} {...properties}>
        {className === 'opinion' && (
          <Avatar sx={{ width: 32, height: 32 }}>
            <Image src={author} alt="" width={32} height={32} sizes="32px" />
          </Avatar>
        )}
        {children}
      </aside>
    ),
    a: ({ href = '', children }) => linkOf(href, children, shops, productLinks),
    p: ({ node, children }) => {
      const links = loneLinksOf(node as HastNode) ?? [];
      const shown = links.map(link => tileOf(link, tiles, shops, productLinks, language));
      // A paragraph of links becomes tiles only when each of them is one; else it stays text.
      return shown.length === 0 || shown.some(tile => !tile) ? (
        <p>{children}</p>
      ) : (
        shown.map((tile, index) => <Fragment key={index}>{tile}</Fragment>)
      );
    },
  };
}

function linkOf(
  href: string,
  children: ReactNode,
  shops: Shop[],
  productLinks: ProductLinkItem[],
): ReactNode {
  if (isTileOnlyLink(href)) return children;
  const code = productCodeOf(href);
  if (code) {
    const link = productLinks.find(candidate => candidate.code === code);
    if (!link) return children;
    return (
      <ProductMenu link={link} shops={shops}>
        {children}
      </ProductMenu>
    );
  }
  const relation = relationOf(href, shops);
  if (!relation) return <Link href={href}>{children}</Link>;
  return (
    <Link component="a" href={href} target="_blank" rel={relation}>
      {children}
      {isYouTubeLink(href) && <Icon name="external" size={18} className="external" />}
    </Link>
  );
}

/**
 * The Markdown of a text, without a wrapper; `shiftHeadings` puts its highest heading at `<h2>`; `productLinks`: the
 * products linked in the text of an article (SEL-06).
 */
export async function MarkdownText({
  text,
  shiftHeadings = true,
  productLinks = [],
  tiles = { articles: [], kits: [] },
}: {
  text: string;
  shiftHeadings?: boolean;
  productLinks?: ProductLinkItem[];
  /** TILE-01: the articles and the kits of the tiles of an article. */
  tiles?: TextTiles;
}): Promise<ReactNode> {
  const shops = await readShops();
  // DEC-303: a road trip tile of an English text names the English address.
  const language = contentLanguageOf(await requestLanguage());
  return (
    <Markdown
      remarkPlugins={[
        ...(shiftHeadings ? [headingLevels] : []),
        panoramaNotes,
        chapterBoxes,
        chapterTables,
      ]}
      urlTransform={url => resolveLink(url)}
      disallowedElements={['img']}
      skipHtml
      components={componentsOf(shops, productLinks, tiles, language)}
    >
      {text}
    </Markdown>
  );
}

/** A whole text in Markdown, with the look of the prose of the site. */
export function MarkdownContent({
  text,
  productLinks = [],
  tiles,
}: {
  text: string;
  /** CONV-10: the products and the kits that the cards of the text may show. */
  productLinks?: ProductLinkItem[];
  tiles?: TextTiles;
}): ReactNode {
  return (
    <Box sx={proseSx}>
      <MarkdownText text={text} productLinks={productLinks} {...(tiles && { tiles })} />
    </Box>
  );
}
