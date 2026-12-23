/**
 * The page of a showroom of « Showrooms », `/tests-materiel/<code>` (SHOW-08 to SHOW-11, DEC-186, DEC-209), very simple:
 * its title, its short introduction, then one list, as the home page, without pagination nor titles of categories
 * (DEC-249): first its kits (the showroom of Amazon carries the one list of the gear of the author), each
 * card opening the list at its shop (counted as a list opened from a row, `selection-row`), then the articles and the
 * products of its sections in their order, each product card leading to the page of its test (SHOW-12, DEC-339). DEC-303: the same page in a full language, under `/<language>/gear/<code>`; its guides are the
 * translated sheets.
 */
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ContentLanguage, GetShowroomAnswer, Shop } from '@mva/shared';
import { readShops } from '@/backend/shops';
import { productPageOf, showroomOf } from '@/backend/showrooms';
import { MarkdownText } from '@/components/articles/markdown-content';
import { kitCard, productCard } from '@/components/articles/text-tile';
import type { CardItem } from '@/components/cards/content-card';
import { ListPage } from '@/components/layout/list-page';
import { ProductTestPage, productRouteMetadata } from './product-page';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { sectionPath, showroomPath } from '@/navigation/paths';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { readSettings } from '@/settings/settings';

/** SHOW-10: the canonical URL is the page itself. */
export function showroomMetadata(
  showroom: GetShowroomAnswer,
  language: ContentLanguage = 'fr',
): Metadata {
  const { site } = messagesOf(language);
  const path = showroomPath(showroom.code, language);
  return {
    title: pageTitle(showroom.title, site),
    description: showroom.description,
    // DEC-325: the same showroom in each full language where its page exists.
    alternates: alternatesOf(
      path,
      contentPaths(
        other => showroomPath(showroom.code, other),
        other => showroom.languages.includes(other),
      ),
    ),
    openGraph: openGraphOf(
      path,
      { title: showroom.title, description: showroom.description },
      undefined,
      site,
    ),
    twitter: twitterOf({ title: showroom.title, description: showroom.description }, site),
  };
}

/**
 * SHOW-08: the metadata of `/tests-materiel/<code>`: a showroom, else the page of a product (SHOW-12); noindex for a
 * code that neither has.
 */
export async function showroomRouteMetadata(
  code: string,
  language: ContentLanguage,
): Promise<Metadata> {
  const showroom = await showroomOf(code, language);
  const metadata = showroom
    ? showroomMetadata(showroom, language)
    : await productRouteMetadata(code, language);
  return metadata ?? { robots: { index: false } };
}

/** SHOW-08: the page of `/tests-materiel/<code>`: a showroom, else the page of a product (SHOW-12), else 404. */
export async function ShowroomRoutePage({
  code,
  language,
}: {
  code: string;
  language: ContentLanguage;
}) {
  const showroom = await showroomOf(code, language);
  if (showroom) return <ShowroomPage showroom={showroom} language={language} />;
  const product = await productPageOf(code, language);
  if (!product) notFound();
  return <ProductTestPage page={product} language={language} />;
}

async function ShowroomPage({
  showroom,
  language,
}: {
  showroom: GetShowroomAnswer;
  language: ContentLanguage;
}) {
  const shops = await readShops();
  return (
    <ListPage
      measure={{ page: 'showroom', slug: showroom.code }}
      // DEC-264: the name of the entry of « Mon matériel » (« Mon matériel Amazon »), lighter than its catch line, which
      // stays the title of the document for the search engines.
      title={showroom.name}
      intro={<MarkdownText text={showroom.intro} shiftHeadings={false} />}
      items={cardsOf(showroom, shops, language)}
      empty={null}
      structuredData={structuredData(showroom, language)}
    />
  );
}

/** DEC-249: the kits first, simple as the other tiles (without their sentence), then every section in its order. */
function cardsOf(
  showroom: GetShowroomAnswer,
  shops: Shop[],
  language: ContentLanguage,
): CardItem[] {
  const kits = showroom.selections
    .map(kit => kitCard({ kit, shops, place: 'selection-row' }))
    .filter(card => card !== null)
    .map(card => ({ ...card, description: undefined }));
  const sections = showroom.sections.flatMap(section =>
    // SHOW-12, DEC-339: a product card leads to the page of its test, where its tile leads to its shop.
    section.products.map(product =>
      testCard(productCard({ product, shops, place: 'showroom' }), language),
    ),
  );
  return [...kits, ...sections];
}

/** SHOW-12: the card of a product without its link to the shop nor its mention: it leads to the page of its test. */
function testCard(
  { link: _link, note: _note, ...card }: CardItem,
  language: ContentLanguage,
): CardItem {
  return { ...card, href: showroomPath(card.key, language) };
}

/** SHOW-10, DEC-282: a `CollectionPage` of the showroom with its `BreadcrumbList`. */
function structuredData(showroom: GetShowroomAnswer, language: ContentLanguage): object {
  const { siteUrl } = readSettings();
  const messages = messagesOf(language);
  const path = showroomPath(showroom.code, language);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: showroom.title,
        description: showroom.description,
        url: `${siteUrl}${path}`,
        inLanguage: messages.site.locale,
      },
      breadcrumbList(
        [
          { name: messages.site.name, path: homePathOf(language) },
          { name: messages.gear.metaTitle, path: sectionPath(language, 'gear') },
          { name: showroom.name, path },
        ],
        siteUrl,
      ),
    ],
  };
}
