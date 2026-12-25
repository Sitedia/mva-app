/**
 * The home page (section 4.1, DEC-242): the list of the guides, all of them on one page (a whole that has an end, about
 * fifty sheets, without the sheets of the models of car), under its heading (the only `<h1>`, distinct from the name of
 * the site in the top bar) and a short
 * introduction that says what the site is and its number of sheets; each stage of the path (`?etape=`, DEC-244) is a
 * page of its own, indexed with its own title and canonical URL, with the stages as filters (DEC-334).
 * The former list, `/guides-pratiques`, redirects here.
 */
import { SHARE_IMAGE, openGraphOf, twitterOf } from '@/seo/open-graph';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { listAllArticles } from '@/backend/articles';
import { readNavigation } from '@/backend/navigation';
import { frenchNumber } from '@/components/chat/french-number';
import { listPhotos } from '@/backend/travels';
import { choiceOf } from '@/articles/list-query';
import { sheetsInOrder } from '@/articles/sheets';
import { stageFilters, stagesOf } from '@/articles/stages';
import { articleCard } from '@/components/cards/card-items';
import { ListPage } from '@/components/layout/list-page';
import { SocialLinks } from '@/components/layout/social-links';
import { messages } from '@/messages/fr';
import { categoryPath } from '@/navigation/paths';
import { JsonLd } from '@/seo/json-ld';
import { SAME_AS } from '@/seo/profiles';
import { StageStructuredData, stageMetadata } from '@/seo/stage-page';
import { readSettings } from '@/settings/settings';

type Parameters = Record<string, string | string[] | undefined>;
type Properties = { searchParams: Promise<Parameters> };

export async function generateMetadata({ searchParams }: Properties): Promise<Metadata> {
  const parameters = await searchParams;
  const chosen = choiceOf(parameters['etape']);
  const { stages } = await readPillars();
  const stage = chosen ? stages.find(item => item.code === chosen) : undefined;
  // PAGE-01, DEC-282: an unknown stage answers 404 and carries noindex without a canonical to /.
  if (chosen && !stage) return { robots: { index: false } };
  const { siteUrl } = readSettings();
  const homeUrl = `${siteUrl.replace(/\/$/, '')}/`;
  // LIST-02, SEO-03: a stage keeps its own URL.
  if (!stage) {
    return {
      title: { absolute: messages.site.homeTitle },
      alternates: { canonical: homeUrl },
      openGraph: openGraphOf(homeUrl, {
        title: messages.site.homeTitle,
        description: messages.site.description,
      }),
      twitter: twitterOf({
        title: messages.site.homeTitle,
        description: messages.site.description,
      }),
    };
  }
  return stageMetadata(stage, 'fr');
}

export default async function HomePage({ searchParams }: Properties) {
  const parameters = await searchParams;
  // DEC-244: a former filter on a category leads to the nearest stage of the path.
  const former = choiceOf(parameters['categorie']);
  if (former) permanentRedirect(categoryPath(former));
  const chosen = choiceOf(parameters['etape']);
  const { pillars, stages, photos } = await readPillars();
  const activeStage = chosen ? stages.find(stage => stage.code === chosen) : undefined;
  // An unknown stage answers 404.
  if (chosen && !activeStage) notFound();
  // DEC-243, DEC-244: the numbering stays the one of the whole path, whatever the stage chosen.
  const shown = activeStage ? pillars.filter(item => item.stage === activeStage.code) : pillars;
  // DEC-282: each indexed stage page has its own <h1>, intro, and CollectionPage JSON-LD so it isn't a duplicate of /.
  const title = activeStage
    ? messages.articles.stageHeading(activeStage.name)
    : messages.home.heading;
  const intro = activeStage ? (
    <p>{messages.articles.stageIntro(activeStage.name, shown.length)}</p>
  ) : (
    <>
      <HomeIntro count={pillars.length} />
      <SocialLinks label={messages.footer.followLabel} />
    </>
  );
  const after = activeStage ? (
    <StageStructuredData stage={activeStage} language="fr" />
  ) : (
    <HomeStructuredData />
  );
  return (
    <ListPage
      title={title}
      intro={intro}
      after={after}
      // DEC-334: the stages are the filters of a page of a stage only; the whole list has none.
      filters={activeStage && stageFilters(stages, activeStage, 'fr')}
      items={shown.map(item =>
        articleCard(item, { photo: item.photo ? photos.get(item.photo) : undefined }),
      )}
      empty={messages.articles.empty}
    />
  );
}

/**
 * DEC-242, DEC-244: the sheets of the home page, all of them, without the sheets of the models of car (found from
 * Google), in the order of the path, and the stages of the path in their order (the one of their first sheet).
 */
async function readPillars() {
  // DEC-245: the tile of a sheet shows the photo that opens it, a photo « à ne pas reproduire » included (its own sheet).
  const [all, { items }] = await Promise.all([listAllArticles('guide'), listPhotos(true)]);
  const pillars = sheetsInOrder(all);
  const stages = stagesOf(pillars);
  // DEC-245: the photos of the author that open the sheets, by name.
  const photos = new Map(items.map(photo => [photo.name, photo]));
  return { pillars, stages, photos };
}

/**
 * DEC-242: what the site is, in a few sentences under its name, instead of a field, with its number of sheets. DEC-263:
 * without the tagline; its margin is that of every list page (`PageHead`). DEC-292: then the size of the knowledge of
 * Léo (its concepts and its testimonies, counted by the corpus at its publication), its numbers in bold, when known.
 */
async function HomeIntro({ count }: { count: number }) {
  const text = messages.home;
  const { knowledge } = await readNavigation();
  return (
    <>
      <p>
        {/* DEC-242: the number of sheets in the same size and colour as the rest of the sentence. */}
        {text.introStart} {text.introCount(count)}
        {text.introEnd}
      </p>
      {knowledge && (
        <p>
          {text.knowledgeStart} <strong>{frenchNumber(knowledge.concepts)}</strong>{' '}
          {text.afterConcepts} <strong>{frenchNumber(knowledge.testimonies)}</strong>{' '}
          {text.afterTestimonies}
        </p>
      )}
    </>
  );
}

// SEO-06, DEC-282, DEC-364: WebSite (with trailing slash URL and alternateName for Google Site Names) linked to Organization.
// The domain is never an alternate name: Google takes it as the fallback it may show instead of the name.
function HomeStructuredData() {
  const { siteUrl } = readSettings();
  const root = siteUrl.replace(/\/$/, '');
  const homeUrl = `${root}/`;
  const organizationId = `${root}/#organization`;
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${root}/#website`,
            name: messages.site.name,
            alternateName: ['Ma Voiture Aménagée - Léo'],
            url: homeUrl,
            inLanguage: 'fr-FR',
            publisher: { '@id': organizationId },
          },
          // DEC-357: the page itself, with its image (the image to share of the site, a photo of the author).
          {
            '@type': 'WebPage',
            '@id': `${root}/#webpage`,
            url: homeUrl,
            name: messages.site.homeTitle,
            description: messages.site.description,
            inLanguage: 'fr-FR',
            isPartOf: { '@id': `${root}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: `${root}${SHARE_IMAGE.url}`,
              width: SHARE_IMAGE.width,
              height: SHARE_IMAGE.height,
              caption: SHARE_IMAGE.alt,
            },
          },
          {
            '@type': 'Organization',
            '@id': organizationId,
            name: messages.site.name,
            url: homeUrl,
            sameAs: SAME_AS,
            logo: {
              '@type': 'ImageObject',
              url: `${root}/icon/large`,
              width: 512,
              height: 512,
            },
          },
        ],
      }}
    />
  );
}
