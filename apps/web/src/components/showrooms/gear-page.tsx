/**
 * « Mon matériel », `/tests-materiel` (SECT-02, DEC-448): the one page of the gear of the author, by need. Under its
 * introduction, which says the partnership, each need has its title, the words of the corpus (what to choose, the words
 * of the author, the link to its sheet), then its products, each a card that leads to its shop. DEC-303: the same page in
 * a full language.
 */
import Box from '@mui/material/Box';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import type { ContentLanguage, GetShowroomAnswer } from '@mva/shared';
import { readShops } from '@/backend/shops';
import { readGear } from '@/backend/showrooms';
import { readSheetSlugs } from '@/backend/translations';
import { MarkdownText } from '@/components/articles/markdown-content';
import { productCard } from '@/components/articles/text-tile';
import { ListPage } from '@/components/layout/list-page';
import { sheetPath } from '@/languages/language-paths';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { sectionPath } from '@/navigation/paths';
import { PRODUCT_SHEETS } from '@/product-sheets';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import { readSettings } from '@/settings/settings';

/** The words of a need, then the sentence of the author, set apart by a line. */
const needSx = {
  '& p': { m: 0 },
  '& blockquote': {
    m: 0,
    mt: 1.5,
    pl: 2,
    borderLeft: '2px solid',
    borderColor: 'divider',
    color: 'text.secondary',
    fontStyle: 'italic',
  },
} as const;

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
      sections={needsOf(gear).map(need => ({
        id: need.category,
        title: need.categoryName,
        intro: need.intro && (
          <Box sx={needSx}>
            <MarkdownText text={need.intro} shiftHeadings={false} />
          </Box>
        ),
        items: need.products.map(product => productCard({ product, shops, place: 'showroom' })),
      }))}
      empty={messages.articles.empty}
      structuredData={structuredData(language)}
    />
  );
}

/**
 * DEC-448: the needs, the sections with an introduction. The corpus also sends the rest of the gear, in a section
 * without one, for Léo alone (CHAT-07); a corpus older than the needs introduces no section, and shows them all.
 */
export function needsOf(gear: GetShowroomAnswer | null): GetShowroomAnswer['sections'] {
  const sections = gear?.sections ?? [];
  const needs = sections.filter(section => section.intro);
  return needs.length > 0 ? needs : sections;
}

/** DEC-448: a former page under `/tests-materiel/`: a product leads to the sheet of its need, a showroom to the page. */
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
