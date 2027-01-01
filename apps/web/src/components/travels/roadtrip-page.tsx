/**
 * The page of a road trip (`/road-trips/<code>`, RTRIP-02), with the layout of a sheet (DEC-179, DEC-334): its title over
 * its period and its nights, then the signature of the author, as a sheet of the path; its cover; the story of the author, in the first person, when he
 * wrote it; the steps with their photos, else the photos in their order; the tile of the sheet « L'équipement complet »
 * (DEC-266), at the end of the album (DEC-278); « Kits pour s'équiper », its lists (SEL-04). DEC-334: no link to the
 * previous and the next road trip. A click on a photo opens the slideshow (GAL-05), its link leads to its page
 * (GAL-02, PHOTO-01). JSON-LD `BlogPosting`, with its vehicle and an `ImageObject` per photo (GAL-03). DEC-303: the same
 * page in a full language, under `/<language>/road-trips/<code>`.
 */
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  KEBAB_CASE,
  type ArticleItem,
  type ContentLanguage,
  type GetRoadtripAnswer,
} from '@mva/shared';
import { listAllArticles } from '@/backend/articles';
import { listTranslations } from '@/backend/translations';
import { getRoadtrip, listPhotos } from '@/backend/travels';
import { AuthorLine } from '@/components/articles/author-line';
import { HeaderImage } from '@/components/articles/header-image';
import { MarkdownContent } from '@/components/articles/markdown-content';
import { PageActions } from '@/components/articles/page-actions';
import { ArticleTile } from '@/components/articles/text-tile';
import { photoImage, photoOf } from '@/components/cards/card-items';
import { DetailPage } from '@/components/layout/detail-page';
import { Section } from '@/components/layout/section';
import { SelectionRow } from '@/components/selections/selection-row';
import { staticPathOf, translationPath } from '@/languages/language-paths';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { travelMessagesOf } from '@/messages/travels';
import { photoPath, roadtripPath, sectionPath } from '@/navigation/paths';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { photoObject } from '@/seo/photo-json-ld';
import { readSettings } from '@/settings/settings';
import { PhotoMosaic } from './photo-mosaic';
import { PhotoSlideshow } from './photo-slideshow';
import { roadtripFactList } from './roadtrip-facts';
import { photoSlide } from './slides';

/** DEC-266, DEC-278: the sheet of the path that a road trip shows after its photos, « L'équipement complet » (sheet 36). */
const GEAR_SHEET = 'equipement-complet-road-trip';

async function readRoadtrip(
  code: string,
  language: ContentLanguage,
): Promise<GetRoadtripAnswer | null> {
  return KEBAB_CASE.test(code) ? getRoadtrip(code, language) : null;
}

function descriptionOf(roadtrip: GetRoadtripAnswer, language: ContentLanguage): string {
  return (
    roadtrip.description ??
    travelMessagesOf(language).roadtrip.fallbackDescription(roadtrip.title, roadtrip.period)
  );
}

export async function roadtripMetadata(code: string, language: ContentLanguage): Promise<Metadata> {
  const roadtrip = await readRoadtrip(code, language);
  if (!roadtrip) return { robots: { index: false } };
  const { site } = messagesOf(language);
  const description = descriptionOf(roadtrip, language);
  const images = roadtrip.cover
    ? [
        {
          url: photoPath(roadtrip.cover.path),
          width: roadtrip.cover.width,
          height: roadtrip.cover.height,
          alt: roadtrip.cover.alt,
        },
      ]
    : [];
  const path = roadtripPath(roadtrip.code, language);
  return {
    title: pageTitle(roadtrip.title, site),
    description,
    // DEC-325: the same road trip in each full language where its page exists.
    alternates: alternatesOf(
      path,
      contentPaths(
        other => roadtripPath(roadtrip.code, other),
        other => roadtrip.languages.includes(other),
      ),
    ),
    openGraph: openGraphOf(path, { title: roadtrip.title, description, images }, {}, site),
    twitter: twitterOf({ title: roadtrip.title, description, images }, site),
  };
}

export async function RoadtripRoutePage({
  code,
  language,
}: {
  code: string;
  language: ContentLanguage;
}) {
  const roadtrip = await readRoadtrip(code, language);
  if (!roadtrip) notFound();
  const texts = travelMessagesOf(language).roadtrip;
  const [gear, photos] = await Promise.all([gearSheetOf(language), listPhotos(true, language)]);
  const { siteUrl } = readSettings();
  return (
    <DetailPage
      measure={{ page: 'roadtrip', slug: roadtrip.code }}
      title={roadtrip.title}
      meta={roadtripFactList(roadtrip, language)}
      signature={<AuthorLine />}
      photo={<HeaderImage image={photoImage(roadtrip.cover)} />}
      structuredData={structuredData(roadtrip, siteUrl, language)}
    >
      <PageActions
        back={{ href: sectionPath(language, 'roadtrips'), text: texts.back }}
        // DEC-334: the road trips around it, computed by the publication.
        previous={
          roadtrip.previous && {
            href: roadtripPath(roadtrip.previous.code, language),
            label: roadtrip.previous.title,
          }
        }
        next={
          roadtrip.next && {
            href: roadtripPath(roadtrip.next.code, language),
            label: roadtrip.next.title,
          }
        }
      />
      {roadtrip.story && (
        <Section id="recit" title={texts.story} measure="chapitre-1">
          <MarkdownContent text={roadtrip.story} />
        </Section>
      )}
      <PhotoSlideshow photos={roadtrip.photos.map(photo => photoSlide(photo, language))}>
        <Journey
          roadtrip={roadtrip}
          section={roadtrip.story ? 'chapitre-2' : 'chapitre-1'}
          language={language}
        />
      </PhotoSlideshow>
      {/* DEC-278: the tile of the sheet 36 ends the album, once the reader has seen the photos. */}
      {gear && (
        <ArticleTile
          article={gear.article}
          // DEC-245: the photo of the author that opens the sheet, not its illustration.
          photo={photoOf(gear.article, new Map(photos.items.map(item => [item.name, item])))}
          {...(gear.href && { href: gear.href })}
        />
      )}
      <SelectionRow selections={roadtrip.selections} />
    </DetailPage>
  );
}

/**
 * DEC-264: the sheet of the path that ends the album, with its address; none while that sheet isn't published.
 * DEC-303: in a full language, its translation.
 */
async function gearSheetOf(
  language: ContentLanguage,
): Promise<{ article: ArticleItem; href?: string } | null> {
  if (language === 'fr') {
    const guides = await listAllArticles('guide');
    const guide = guides.find(item => item.code === GEAR_SHEET);
    return guide ? { article: guide } : null;
  }
  const translations = await listTranslations(language);
  const sheet = translations.find(item => item.source === GEAR_SHEET);
  return sheet ? { article: sheet, href: translationPath(language, sheet.code) } : null;
}

// RTRIP-02: the steps one under the other, each with its place and its photos, without the title « Les étapes » (DEC-264);
// without steps, the photos in their order. `section`: its name for the measure of the audience (ANA-03).
function Journey({
  roadtrip,
  section,
  language,
}: {
  roadtrip: GetRoadtripAnswer;
  section: string;
  language: ContentLanguage;
}) {
  const texts = travelMessagesOf(language).roadtrip;
  if (roadtrip.steps.length === 0) {
    return (
      <Section id="photos" title={texts.photos} measure={section}>
        <PhotoMosaic photos={roadtrip.photos} language={language} />
      </Section>
    );
  }
  return (
    <Box component="section" data-mva-section={section}>
      <Stack component="ol" spacing={5} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {roadtrip.steps.map((step, index) => (
          <Stack component="li" key={index} spacing={2}>
            <Typography variant="h2" component={roadtrip.story ? 'h3' : 'h2'}>
              {step.place}
            </Typography>
            {step.content && <MarkdownContent text={step.content} />}
            {step.photos.length > 0 && <PhotoMosaic photos={step.photos} language={language} />}
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

function structuredImagesOf(
  roadtrip: GetRoadtripAnswer,
  siteUrl: string,
  language: ContentLanguage,
): object[] | undefined {
  if (roadtrip.photos.length > 0) {
    return roadtrip.photos.map(photo => photoObject(photo, siteUrl, language));
  }
  return roadtrip.cover ? [photoObject(roadtrip.cover, siteUrl, language)] : undefined;
}

// GAL-03, DEC-282: a BlogPosting of the author with an ImageObject per photo and its BreadcrumbList.
function structuredData(
  roadtrip: GetRoadtripAnswer,
  siteUrl: string,
  language: ContentLanguage,
): object {
  const { site } = messagesOf(language);
  const path = roadtripPath(roadtrip.code, language);
  const url = `${siteUrl}${path}`;
  const images = structuredImagesOf(roadtrip, siteUrl, language);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: roadtrip.title,
        description: descriptionOf(roadtrip, language),
        url,
        mainEntityOfPage: url,
        inLanguage: site.locale,
        ...(roadtrip.vehicle && { about: { '@type': 'Car', name: roadtrip.vehicle.name } }),
        ...(images && { image: images }),
        author: {
          '@type': 'Person',
          name: site.author,
          url: `${siteUrl}${staticPathOf(language, 'about')}`,
        },
        publisher: {
          '@type': 'Organization',
          name: site.name,
          logo: { '@type': 'ImageObject', url: `${siteUrl}/icon/large` },
        },
      },
      breadcrumbList(
        [
          { name: site.name, path: homePathOf(language) },
          {
            name: travelMessagesOf(language).roadtrips.metaTitle,
            path: sectionPath(language, 'roadtrips'),
          },
          { name: roadtrip.title, path },
        ],
        siteUrl,
      ),
    ],
  };
}
