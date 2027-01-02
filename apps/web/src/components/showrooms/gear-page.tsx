/**
 * « Mes tests matériel », `/tests-materiel` (SECT-02, DEC-448, DEC-449): the one list of the gear of the author. Under its
 * introduction, which says the partnership, each section has its title and its products, each a card that leads to the
 * page of its test (SHOW-12); what to choose is said by the practical sheets, never here. DEC-303: the same page in a full
 * language.
 */
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import type { ContentLanguage } from '@mva/shared';
import { readShops } from '@/backend/shops';
import { readGear, shownSections } from '@/backend/showrooms';
import { readSheetSlugs } from '@/backend/translations';
import { MarkdownText } from '@/components/articles/markdown-content';
import { productCard } from '@/components/articles/text-tile';
import { UsageLine } from '@/components/showrooms/usage-line';
import type { CardItem } from '@/components/cards/content-card';
import { ListPage } from '@/components/layout/list-page';
import { sheetPath } from '@/languages/language-paths';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { productPath, sectionPath } from '@/navigation/paths';
import { PRODUCT_SHEETS } from '@/product-sheets';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import { readSettings } from '@/settings/settings';

const FORMER_SHOWROOMS = new Set(['amazon', 'decathlon', 'dacia']);

export function gearMetadata(language: ContentLanguage): Metadata {
  const { gear, site } = messagesOf(language);
  const path = sectionPath(language, 'gear');
  const texts = { title: gear.metaTitle, description: gear.metaDescription };
  return {
    title: pageTitle(gear.metaTitle, site),
    description: gear.metaDescription,
    alternates: alternatesOf(
      path,
      contentPaths(other => sectionPath(other, 'gear')),
    ),
    openGraph: openGraphOf(path, texts, undefined, site),
    twitter: twitterOf(texts, site),
  };
}

export async function GearPage({ language }: { language: ContentLanguage }) {
  const messages = messagesOf(language);
  const [gear, shops] = await Promise.all([readGear(language), readShops()]);
  return (
    <ListPage
      measure={{ page: 'showroom', slug: 'materiel' }}
      title={messages.gear.title}
      intro={gear && <MarkdownText text={gear.intro} shiftHeadings={false} />}
      items={[]}
      sections={shownSections(gear).map(section => ({
        id: section.category,
        title: section.categoryName,
        items: section.products.map(product =>
          testCard(
            {
              ...productCard({ product, shops, place: 'showroom' }),
              status: <UsageLine isCurrent={product.isCurrent} replacement={product.replacement} />,
            },
            language,
          ),
        ),
      }))}
      empty={messages.articles.empty}
      structuredData={structuredData(language)}
    />
  );
}

/** SHOW-12: the card of a product without its link to the shop nor its mention: it leads to the page of its test. */
export function testCard(
  { link: _link, note: _note, ...card }: CardItem,
  language: ContentLanguage,
): CardItem {
  return { ...card, href: productPath(card.key, language) };
}

/**
 * DEC-448, DEC-449: a former page under `/tests-materiel/`: a product out of the list leads to the sheet of its need, a
 * showroom to the list.
 */
export async function redirectFormerGear(code: string, language: ContentLanguage): Promise<never> {
  const sheet = PRODUCT_SHEETS[code];
  if (sheet) permanentRedirect(sheetPath(language, sheet, await readSheetSlugs(language)));
  if (FORMER_SHOWROOMS.has(code)) permanentRedirect(sectionPath(language, 'gear'));
  notFound();
}

/** SHOW-10, DEC-282: a `CollectionPage` with its `BreadcrumbList`, never a `Product` (DEC-342). */
function structuredData(language: ContentLanguage): object {
  const { siteUrl } = readSettings();
  const { gear, site } = messagesOf(language);
  const path = sectionPath(language, 'gear');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: gear.metaTitle,
        description: gear.metaDescription,
        url: `${siteUrl}${path}`,
        inLanguage: site.locale,
      },
      breadcrumbList(
        [
          { name: site.name, path: homePathOf(language) },
          { name: gear.title, path },
        ],
        siteUrl,
      ),
    ],
  };
}
