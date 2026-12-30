/**
 * The numbered sheets of the path (LIST-01, DEC-436), on their own page in every language: `/fiches-pratiques`,
 * `/en/guides`. The same list, filtered on a stage of the path (`?etape=`, DEC-244, DEC-326), keeps its address under
 * the home page, with the stages as filters.
 */
import type { Language } from '@mva/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { listPathSheets, type PathSheet } from '@/articles/path-sheets';
import { stageFilters, stagesOf, type Stage } from '@/articles/stages';
import { listPhotos } from '@/backend/travels';
import { articleCard } from '@/components/cards/card-items';
import { ListPage } from '@/components/layout/list-page';
import { staticPathOf } from '@/languages/language-paths';
import { contentLanguageOf, homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { alternatesOf, staticPaths } from '@/seo/alternates';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import { StageStructuredData, stageMetadata } from '@/seo/stage-page';
import { readSettings } from '@/settings/settings';

export function sheetsMetadata(language: Language): Metadata {
  const { articles, site } = messagesOf(language);
  const path = staticPathOf(language, 'sheets');
  const page = { title: articles.metaTitle, description: articles.description };
  return {
    title: pageTitle(page.title, site),
    description: page.description,
    alternates: alternatesOf(path, staticPaths('sheets')),
    openGraph: openGraphOf(path, page, undefined, site),
    twitter: twitterOf(page, site),
  };
}

/** The metadata of a stage; an unknown one isn't indexed, and its page answers 404. */
export async function stagePageMetadata(language: Language, code: string): Promise<Metadata> {
  const stage = stagesIn(await listPathSheets(language)).find(item => item.code === code);
  return stage ? stageMetadata(stage, language) : { robots: { index: false } };
}

export async function SheetsPage({ language }: { language: Language }) {
  const { articles, navigation } = messagesOf(language);
  const sheets = await listPathSheets(language);
  return (
    <ListPage
      measure={{ page: 'list', slug: 'fiches-pratiques' }}
      title={sheets.length > 0 ? articles.heading(sheets.length) : navigation.home}
      intro={<p>{articles.intro(sheets.length)}</p>}
      items={await cardsOf(sheets, language)}
      empty={articles.empty}
      structuredData={structuredData(sheets, language)}
    />
  );
}

export async function StagePage({ language, code }: { language: Language; code: string }) {
  const { articles } = messagesOf(language);
  const sheets = await listPathSheets(language);
  const stages = stagesIn(sheets);
  const stage = stages.find(item => item.code === code);
  if (!stage) notFound();
  // DEC-243, DEC-244: the numbering stays the one of the whole path.
  const shown = sheets.filter(({ item }) => item.stage === stage.code);
  return (
    <ListPage
      // Without it, the measure would read the home page from the path.
      measure={{ page: 'list', slug: `etape-${stage.code}` }}
      title={articles.stageHeading(stage.name)}
      intro={<p>{articles.stageIntro(stage.name, shown.length)}</p>}
      filters={stageFilters(stages, stage, language)}
      items={await cardsOf(shown, language)}
      empty={articles.empty}
      after={<StageStructuredData stage={stage} language={language} />}
    />
  );
}

function stagesIn(sheets: PathSheet[]): Stage[] {
  return stagesOf(sheets.map(({ item }) => item));
}

/** DEC-245: the tile of a sheet shows the photo that opens it, a photo « à ne pas reproduire » included. */
async function cardsOf(sheets: PathSheet[], language: Language) {
  const { items } = await listPhotos(true, contentLanguageOf(language));
  const photos = new Map(items.map(photo => [photo.name, photo]));
  return sheets.map(({ item, href }) =>
    articleCard(item, { photo: item.photo ? photos.get(item.photo) : undefined, href }),
  );
}

function structuredData(sheets: PathSheet[], language: Language): object {
  const { siteUrl } = readSettings();
  const { articles, navigation, site } = messagesOf(language);
  const path = staticPathOf(language, 'sheets');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: articles.metaTitle,
        description: articles.description,
        url: `${siteUrl}${path}`,
        inLanguage: site.locale,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: sheets.length,
          itemListElement: sheets.map(({ item, href }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.title,
            url: `${siteUrl}${href}`,
          })),
        },
      },
      breadcrumbList(
        [
          { name: site.name, path: homePathOf(language) },
          { name: navigation.home, path },
        ],
        siteUrl,
      ),
    ],
  };
}
