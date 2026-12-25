/**
 * The home page of a language, `/<language>` (TRANS-08, DEC-299): the home heading in that language, a short
 * introduction, and its translated sheets in the order of the path, with the stages of the path as filters
 * (`?etape=`, DEC-326), as on the French home page. A
 * language without any translation yet shows its introduction and says that the sheets are coming. DEC-307: any other
 * `/<word>` that is the code of a published guide leads to its sheet, `/guides-pratiques/<code>`, with a 308.
 */
import { isForeignLanguage, type ForeignLanguage, type TranslationItem } from '@mva/shared';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { choiceOf } from '@/articles/list-query';
import { stageFilters, stagesOf } from '@/articles/stages';
import { getArticle } from '@/backend/articles';
import { readNavigation } from '@/backend/navigation';
import { listTranslations } from '@/backend/translations';
import { listPhotos } from '@/backend/travels';
import { articleCard } from '@/components/cards/card-items';
import { localNumber } from '@/components/chat/french-number';
import { ListPage } from '@/components/layout/list-page';
import { SocialLinks } from '@/components/layout/social-links';
import { translationPath } from '@/languages/language-paths';
import { contentLanguageOf, homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import type { Messages } from '@/messages/fr';
import { articlePath } from '@/navigation/paths';
import { alternatesOf, homePaths } from '@/seo/alternates';
import { JsonLd } from '@/seo/json-ld';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { StageStructuredData, stageMetadata } from '@/seo/stage-page';
import { readSettings } from '@/settings/settings';

type Properties = {
  params: Promise<{ language: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Properties): Promise<Metadata> {
  const { language } = await params;
  if (!isForeignLanguage(language)) return { robots: { index: false } };
  const parameters = await searchParams;
  const chosen = choiceOf(parameters['etape']);
  if (chosen) {
    const stage = stagesOf(await readSheets(language)).find(item => item.code === chosen);
    return stage ? stageMetadata(stage, language) : { robots: { index: false } };
  }
  const { site } = messagesOf(language);
  const path = homePathOf(language);
  return {
    title: { absolute: site.homeTitle },
    description: site.description,
    alternates: alternatesOf(path, homePaths()),
    openGraph: openGraphOf(
      path,
      { title: site.homeTitle, description: site.description },
      undefined,
      site,
    ),
    twitter: twitterOf({ title: site.homeTitle, description: site.description }, site),
  };
}

export default async function TranslatedHomePage({ params, searchParams }: Properties) {
  const { language } = await params;
  if (!isForeignLanguage(language)) return guideOrNotFound(language);
  const messages = messagesOf(language);
  const parameters = await searchParams;
  const chosen = choiceOf(parameters['etape']);
  // DEC-245: the tile of a sheet shows the photo that opens it, a photo « à ne pas reproduire » included (its own sheet).
  const [sheets, { items }] = await Promise.all([
    readSheets(language),
    listPhotos(true, contentLanguageOf(language)),
  ]);
  const stages = stagesOf(sheets);
  const activeStage = chosen ? stages.find(stage => stage.code === chosen) : undefined;
  // An unknown stage answers 404, as in French.
  if (chosen && !activeStage) notFound();
  const shown = activeStage ? sheets.filter(item => item.stage === activeStage.code) : sheets;
  const photos = new Map(items.map(photo => [photo.name, photo]));
  return (
    <ListPage
      title={activeStage ? messages.articles.stageHeading(activeStage.name) : messages.home.heading}
      intro={
        activeStage ? (
          <p>{messages.articles.stageIntro(activeStage.name, shown.length)}</p>
        ) : (
          <>
            <Intro messages={messages} count={sheets.length} />
            <SocialLinks label={messages.footer.followLabel} />
          </>
        )
      }
      filters={activeStage && stageFilters(stages, activeStage, language)}
      items={shown.map(item => ({
        ...articleCard(item, { photo: item.photo ? photos.get(item.photo) : undefined }),
        href: translationPath(language, item.code),
      }))}
      empty={messages.articles.empty}
      after={
        activeStage ? (
          <StageStructuredData stage={activeStage} language={language} />
        ) : (
          <HomeStructuredData language={language} />
        )
      }
    />
  );
}

/** The translated sheets of the path, in its order, without those of the models of car. */
async function readSheets(language: ForeignLanguage): Promise<TranslationItem[]> {
  const translations = await listTranslations(language);
  return translations
    .filter(item => item.order !== null)
    .toSorted((first, second) => (first.order ?? 1000) - (second.order ?? 1000));
}

/**
 * DEC-307: the short address of a guide, `/<code>`, the form that the corpus writes for its internal links, leads to its
 * sheet; any other word stays a page that doesn't exist.
 */
async function guideOrNotFound(word: string): Promise<never> {
  const article = /^[a-z0-9-]+$/.test(word) ? await getArticle(word) : null;
  if (article?.type === 'guide') permanentRedirect(articlePath(word));
  notFound();
}

/** The line « par Ma Voiture Aménagée », what the site is, and the size of the knowledge of Léo (DEC-292). */
async function Intro({ messages, count }: { messages: Messages; count: number }) {
  const text = messages.home;
  const { knowledge } = await readNavigation();
  return (
    <>
      <p>{messages.site.byline}</p>
      <p>
        {text.introStart} {text.introCount(count)}
        {text.introEnd}
      </p>
      {knowledge && (
        <p>
          {text.knowledgeStart}{' '}
          <strong>{localNumber(knowledge.concepts, messages.site.locale)}</strong>{' '}
          {text.afterConcepts}{' '}
          <strong>{localNumber(knowledge.testimonies, messages.site.locale)}</strong>{' '}
          {text.afterTestimonies}
        </p>
      )}
    </>
  );
}

// SEO-06: the WebSite of the language, published by the same Organization as the French site.
function HomeStructuredData({ language }: { language: ForeignLanguage }) {
  const { siteUrl } = readSettings();
  const root = siteUrl.replace(/\/$/, '');
  const { site } = messagesOf(language);
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: site.name,
        url: `${root}${homePathOf(language)}`,
        inLanguage: site.locale,
        publisher: { '@id': `${root}/#organization` },
      }}
    />
  );
}
