/**
 * The page of the test of a product of a showroom, `/tests-materiel/<code>` (SHOW-12, DEC-339 to DEC-341): its title, the
 * tile of the product at its head (its photo, its shop, its button, the mention of a partner link), the link back to its
 * showroom between its neighbours, the paragraph that presents it, then the test of the author, his lived experiences on
 * it, else a box that says the test is being written, and « Continuer la lecture ». No price, no other image.
 * DEC-303: the same page in each language where its showroom is published.
 */
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import type { ContentLanguage } from '@mva/shared';
import type { ProductPage } from '@/backend/showrooms';
import { productPageOf } from '@/backend/showrooms';
import { readShops } from '@/backend/shops';
import { QuoteLine } from '@/components/articles/article-body';
import { NextReads } from '@/components/articles/next-reads';
import { PageActions } from '@/components/articles/page-actions';
import { ProductTile } from '@/components/articles/text-tile';
import { DetailPage } from '@/components/layout/detail-page';
import { Section } from '@/components/layout/section';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { photoPath, sectionPath, showroomPath } from '@/navigation/paths';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import { readSettings } from '@/settings/settings';

/** The short name of a product, in its breadcrumb: its short name, else its full name. */
function nameOf(page: ProductPage): string {
  return page.product.label ?? page.product.name;
}

/** DEC-341: the title of the page, in the words of a search, else the short name of the product. */
function titleOf(page: ProductPage): string {
  return page.product.title ?? nameOf(page);
}

/** SHOW-12, SEO-03: the canonical URL is the page itself, in each language where its showroom is published. */
export function productPageMetadata(page: ProductPage, language: ContentLanguage): Metadata {
  const { site, gear } = messagesOf(language);
  const path = showroomPath(page.product.code, language);
  // DEC-341: « le test » is said only when the test of the author exists.
  const title = page.product.tests.length > 0 ? gear.productTitle(titleOf(page)) : titleOf(page);
  const description =
    page.product.description ?? gear.productDescription(nameOf(page)).slice(0, 160);
  return {
    title: pageTitle(title, site),
    description,
    alternates: alternatesOf(
      path,
      contentPaths(
        other => showroomPath(page.product.code, other),
        other => page.showroom.languages.includes(other),
      ),
    ),
    openGraph: openGraphOf(path, { title, description }, undefined, site),
    twitter: twitterOf({ title, description }, site),
  };
}

/** SHOW-12: the metadata of the page of a product, or null for a code that no showroom shows. */
export async function productRouteMetadata(
  code: string,
  language: ContentLanguage,
): Promise<Metadata | null> {
  const page = await productPageOf(code, language);
  return page ? productPageMetadata(page, language) : null;
}

export async function ProductTestPage({
  page,
  language,
}: {
  page: ProductPage;
  language: ContentLanguage;
}) {
  const shops = await readShops();
  const { gear } = messagesOf(language);
  const neighbour = (product: ProductPage['previous']) =>
    product && {
      href: showroomPath(product.code, language),
      label: product.label ?? product.name,
    };
  return (
    <DetailPage
      measure={{ page: 'product', slug: page.product.code }}
      title={titleOf(page)}
      structuredData={productStructuredData(page, language)}
    >
      <ProductTile
        product={{ ...page.product, selections: [] }}
        shops={shops}
        place="product-sheet"
      />
      <PageActions
        back={{ href: showroomPath(page.showroom.code, language), text: gear.back }}
        previous={neighbour(page.previous)}
        next={neighbour(page.next)}
      />
      {page.product.presentation && (
        <Typography component="p" sx={{ m: 0, fontSize: 16, lineHeight: 1.65 }}>
          {page.product.presentation}
        </Typography>
      )}
      <Section id="test" title={gear.testTitle} measure="test">
        {page.product.tests.length > 0 ? (
          <Stack spacing={3} sx={{ fontSize: 16 }}>
            {page.product.tests.map(test => (
              <QuoteLine
                key={test.code}
                block={{ type: 'experience', text: test.content }}
                sourcesId="sources"
              />
            ))}
          </Stack>
        ) : (
          <Alert severity="info">{gear.testInProgress}</Alert>
        )}
      </Section>
      <NextReads
        language={language}
        orders={page.product.reads}
        // DEC-358: a product belongs to no sheet: its lessons are drawn at random.
        lessons={{ sheet: page.product.code }}
      />
    </DetailPage>
  );
}

/**
 * SHOW-12, DEC-218, DEC-342: a `WebPage` and its `BreadcrumbList`, never a `Product`, which Google rejects without an
 * offer nor a rating: the site shows no price, and invents no rating.
 */
export function productStructuredData(page: ProductPage, language: ContentLanguage): object {
  const { siteUrl } = readSettings();
  const messages = messagesOf(language);
  const path = showroomPath(page.product.code, language);
  const description = page.product.description ?? page.product.presentation;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: titleOf(page),
        url: `${siteUrl}${path}`,
        inLanguage: language,
        ...(description && { description }),
        ...(page.product.photo && {
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: `${siteUrl}${photoPath(page.product.photo.path)}`,
          },
        }),
      },
      breadcrumbList(
        [
          { name: messages.site.name, path: homePathOf(language) },
          { name: messages.gear.title, path: sectionPath(language, 'gear') },
          { name: page.showroom.name, path: showroomPath(page.showroom.code, language) },
          { name: nameOf(page), path },
        ],
        siteUrl,
      ),
    ],
  };
}
