/**
 * SEO-02, DEC-271: the Open Graph of a page: the name of the site, its language, the address of the page (`og:url`, which
 * Next.js doesn't take from the canonical URL), and an image to share, else the image to share of the site. A page that
 * sets its own `openGraph` replaces the one of the layout whole, so every page builds it here. DEC-299: the name and
 * the language are those of the page; French unless a translated page gives its own. DEC-357: the image to share of the
 * site is a photo of the author (the fitted-out Duster, its bed made, doors open), 1200 × 630 as the networks crop it,
 * with the text of its language; the fallback image of the cards (IMG-02) stays the image of an article without one.
 */
import type { Metadata } from 'next';
import share from '../../brand/share.jpg';
import { messages, type Messages } from '@/messages/fr';

type OpenGraph = NonNullable<Metadata['openGraph']>;
type ShareImage = { url: string; width?: number; height?: number; alt?: string };
type Site = Pick<Messages['site'], 'name' | 'locale' | 'shareImageAlt'>;

/** DEC-357: the image to share of the site, with the text of the language of the page. */
export function shareImageOf(site: Pick<Site, 'shareImageAlt'> = messages.site): ShareImage {
  return { url: share.src, width: share.width, height: share.height, alt: site.shareImageAlt };
}

export const SHARE_IMAGE: ShareImage = shareImageOf();

/** The fields shared by every page, for the layout: `fr_FR` from `fr-FR`. */
export function siteOpenGraph(site: Site) {
  return {
    siteName: site.name,
    locale: site.locale.replace('-', '_'),
    type: 'website',
    images: [shareImageOf(site)],
  } as const;
}

export function openGraphOf(
  path: string,
  page: { title?: string; description?: string; images?: ShareImage[] } = {},
  article?: { publishedTime?: string; modifiedTime?: string },
  site: Site = messages.site,
): OpenGraph {
  const shared = siteOpenGraph(site);
  const images = page.images && page.images.length > 0 ? page.images : [...shared.images];
  const common = {
    siteName: shared.siteName,
    locale: shared.locale,
    url: path,
    ...(page.title && { title: page.title }),
    ...(page.description && { description: page.description }),
    images,
  };
  return article ? { ...common, type: 'article', ...article } : { ...common, type: 'website' };
}

type Twitter = NonNullable<Metadata['twitter']>;

/**
 * SEO-02, DEC-282: Twitter card metadata that keeps `summary_large_image` and the image to share of the site when a
 * page overrides the layout metadata (Next.js shallow-merges `twitter`). DEC-357: in the language of the page.
 */
export function twitterOf(
  page: {
    title?: string;
    description?: string;
    images?: ShareImage[];
  },
  site: Pick<Site, 'shareImageAlt'> = messages.site,
): Twitter {
  const images = page.images && page.images.length > 0 ? page.images : [shareImageOf(site)];
  return {
    card: 'summary_large_image',
    ...(page.title && { title: page.title }),
    ...(page.description && { description: page.description }),
    images,
  };
}
