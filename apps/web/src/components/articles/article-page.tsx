/**
 * The page of a sheet of the path or of a model of car (PAGE-01 to TAG-01, `/guides-pratiques/<code>`), rendered on the
 * server (DEC-334): its numbered title over its date and, for a sheet of the path, the signature of the author; the
 * image of its header, which a click opens in large (PHOTO-03, DEC-250); the link back to its list and « Sauvegarder »;
 * its text and its tiles (TILE-01), then its folded panels, « Sécurité », « Témoignages » and « Sources », its notice
 * (LEGAL-01), and « Continuer la lecture ». The page is the
 * context of the window of Léo (DEC-333). DEC-299: a translated sheet, `/<language>/<slug>`, is the same page in its
 * language; its chat reads the French sheet, and answers in it.
 */
import { pageTitle } from '@/seo/page-title';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { breadcrumbList, type BreadcrumbItem } from '@/seo/breadcrumb-json-ld';
import { methodData, reviewNodes } from '@/seo/method-json-ld';
import { illustrationObject, photoObject } from '@/seo/photo-json-ld';
import { markdownAlternate } from '@/seo/markdown-path';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ContentLanguage, ForeignLanguage, GetArticleAnswer } from '@mva/shared';
import { bedDrawingPath, bedDrawingPaths } from '@/articles/bed-drawings';
import { SHEETS_AFTER_CAR, neighboursOf, numberedTitle } from '@/articles/sheets';
import { readShops } from '@/backend/shops';
import { readSheetSlugs } from '@/backend/translations';
import { listSheetLessons } from '@/backend/documents';
import { Generations, generationLinks } from './generations';
import { StudyTile } from './text-tile';
import { getTestimonyTopic } from '@/backend/testimonies';
import { listPhotos, listRoadtrips } from '@/backend/travels';
import { VehicleSizes } from '@/components/articles/vehicle-sizes';
import { ArticleBody } from '@/components/articles/article-body';
import { HeaderImage } from '@/components/articles/header-image';
import { LegalNotice } from '@/components/articles/legal-notice';
import { WriteLine } from '@/components/articles/write-line';
import { NextReads } from '@/components/articles/next-reads';
import { oneTilePerGroup } from '@/articles/one-tile-per-group';
import { AuthorLine } from '@/components/articles/author-line';
import { type NeighbourPage, PageActions } from '@/components/articles/page-actions';
import { SafetySign } from '@/components/articles/safety-sign';
import { VideoFacade } from '@/components/articles/video-facade';
import { videoObject } from '@/components/articles/video-object';
import { articleImage, photoImage } from '@/components/cards/card-items';
import { LeoPage } from '@/components/chat/leo-provider';
import { MethodPanel, MethodText } from '@/components/chat/method';
import { SafetyPanel, SourcesPanel, TestimoniesPanel } from '@/components/chat/page-panels';
import { DetailPage } from '@/components/layout/detail-page';
import { Folds } from '@/components/layout/fold';
import { articleTestimonies } from '@/components/testimonies/page-testimonies';
import { PhotoSlideshow } from '@/components/travels/photo-slideshow';
import { ZoomBadge } from '@/components/layout/zoom-badge';
import { photoSlide } from '@/components/travels/slides';
import { staticPathOf, translationPath } from '@/languages/language-paths';
import { contentLanguageOf, homePathOf } from '@/languages/languages';
import { authorMessagesOf } from '@/messages/author';
import type { Messages } from '@/messages/fr';
import { requestMessages } from '@/messages/request';
import {
  articlePath,
  documentPath,
  imagePath,
  photoPath,
  sectionPath,
  stagePath,
} from '@/navigation/paths';
import { alternatesOf, type LanguagePaths } from '@/seo/alternates';
import { SAME_AS } from '@/seo/profiles';
import { readSettings } from '@/settings/settings';
import { localDate, parisDateTime } from '@/text/dates';

type HeaderImageData = { url: string; width: number; height: number; alt: string };

/** TAG-01, PHOTO-03: the image of the shares and of the structured data: the photo of the header, else the illustration. */
function headerImageOf(article: GetArticleAnswer): HeaderImageData | null {
  const photo = article.photo;
  if (photo) {
    return { url: photoPath(photo.path), width: photo.width, height: photo.height, alt: photo.alt };
  }
  if (!article.image) return null;
  return { url: imagePath(article.image), width: 1280, height: 720, alt: article.image.alt };
}

/** DEC-299: a translated sheet: its language, and the code of its French sheet, which the chat reads. */
export type Translation = { language: ForeignLanguage; source: string };

function pagePathOf(code: string, translation?: Translation): string {
  return translation ? translationPath(translation.language, code) : articlePath(code);
}

/** TRANS-09: `paths`, the sheet in every language where it exists, for its `hreflang` links. */
export function articleMetadata(
  article: GetArticleAnswer,
  paths: LanguagePaths,
  messages: Messages,
  translation?: Translation,
): Metadata {
  const header = headerImageOf(article);
  const images = header ? [header] : [];
  const path = pagePathOf(article.code, translation);
  return {
    title: pageTitle(article.title, messages.site),
    description: article.description,
    alternates: { ...alternatesOf(path, paths), ...markdownAlternate(path) },
    openGraph: openGraphOf(
      path,
      { title: article.title, description: article.description, images },
      // TAG-01: the times carry the offset of France.
      {
        publishedTime: parisDateTime(article.writtenOn),
        modifiedTime: parisDateTime(article.updatedOn),
      },
      messages.site,
    ),
    twitter: twitterOf(
      { title: article.title, description: article.description, images },
      messages.site,
    ),
  };
}

export async function ArticlePage({
  article,
  translation,
}: {
  article: GetArticleAnswer;
  translation?: Translation;
}) {
  const messages = await requestMessages();
  const language = translation?.language ?? 'fr';
  // DEC-303: in a full language, its testimonies, its road trips and its links are those of the language.
  const content = contentLanguageOf(language);
  const text = article.chapters.map(chapter => chapter.content).join('\n');
  const roadtripsRoot = `](${sectionPath(content, 'roadtrips')}/`;
  const isCar = article.contentType === 'vehicle';
  const [topic, roadtrips, shops, photos, slugs, studies] = await Promise.all([
    article.testimonies ? getTestimonyTopic(article.testimonies.code, content) : null,
    // TILE-01: the road trips, read only when a tile of the text names one.
    text.includes(roadtripsRoot) ? listRoadtrips(content) : null,
    readShops(),
    // DEC-245: the photos of the author that open the articles of its tiles, « à ne pas reproduire » included.
    article.related.some(item => item.photo) ? listPhotos(true, content) : null,
    readSheetSlugs(content),
    // STUDY-03, DEC-409: the case study of the car, in French only.
    isCar && language === 'fr' ? listSheetLessons(article.code, undefined) : [],
  ]);
  const study = studies.find(item => item.car === article.code);
  const list = listOf(article, language, messages);
  const testimonies = articleTestimonies(article, topic, messages, content, slugs);
  const caption = article.contentType === 'vehicle' && illustrationCaption(article, messages);
  return (
    <DetailPage
      // DEC-239: no breadcrumb on the site.
      measure={{ page: article.type, slug: article.code }}
      // DEC-253: the number of a sheet of the path in its visible title only; the metadata keep the title alone.
      title={numberedTitle(article.title, article.order)}
      meta={[
        <time key="date" dateTime={article.updatedOn}>
          {localDate(article.updatedOn, messages.site.locale)}
        </time>,
      ]}
      // DEC-253, DEC-334: the signature of the author under the date of a sheet of the path.
      {...(article.order !== null && { signature: <AuthorLine /> })}
      photo={<ArticleHeader article={article} />}
      {...(caption && { caption })}
      structuredData={structuredData(article, messages, translation)}
    >
      <ArticleBody
        // TILE-05: one tile where the text has several in a row.
        chapters={article.chapters.map(chapter => ({
          ...chapter,
          content: oneTilePerGroup(chapter.content),
        }))}
        productLinks={article.productLinks}
        actions={
          <>
            <PageActions
              back={{ href: list.href, text: list.back }}
              // DEC-334: the chevrons of a sheet of the path, computed by the publication; a model of car has none.
              {...(article.order !== null && {
                previous: neighbourOf(article.previous, translation),
                next: neighbourOf(article.next, translation),
              })}
            />
            <Generations
              label={messages.vehicles.otherGenerations}
              links={generationLinks(
                article.vehicle?.generations ?? [],
                code => {
                  if (!translation) return articlePath(code);
                  const slug = slugs.get(code);
                  return slug && translationPath(translation.language, slug);
                },
                messages.vehicles,
              )}
            />
            <SafetySign messages={messages.safetySign} reasons={messages.markdown.safetyReasons} />
          </>
        }
        afterFirstChapter={
          <>
            {study && <StudyTile study={study} />}
            {article.video && <VideoFacade video={article.video} title={article.title} />}
            {article.vehicleSizes && (
              <VehicleSizes
                sizes={article.vehicleSizes}
                name={article.label ?? article.title}
                drawingPath={index => bedDrawingPath(language, article.code, index)}
                messages={messages}
              />
            )}
          </>
        }
        tiles={{
          articles: article.related,
          kits: article.selections,
          roadtrips: roadtrips?.items ?? [],
          photos: new Map((photos?.items ?? []).map(photo => [photo.name, photo])),
        }}
      />
      <MethodText
        page="sheet"
        language={language}
        method={article.method}
        testimonies={testimonies}
        sources={article.sources}
        reviewedOn={article.reviewedOn}
      />
      <Folds>
        <MethodPanel method={article.method} />
        <SafetyPanel warnings={article.safety} />
        <TestimoniesPanel
          testimonies={testimonies}
          more={
            topic?.more
              ? [
                  {
                    href: documentPath(topic.more, content),
                    text: messages.article.moreTestimonies,
                  },
                ]
              : []
          }
        />
        <SourcesPanel sources={article.sources} products={article.productLinks} shops={shops} />
      </Folds>
      <LegalNotice />
      <WriteLine language={language} text={authorMessagesOf(language).sheetLine} />
      <NextReads
        language={language}
        // DEC-399: a sheet of the path leads to its lessons, a model of car to the cars around it.
        {...(article.order === null
          ? {
              orders: SHEETS_AFTER_CAR,
              car: translation?.source ?? article.code,
              // STUDY-03: the study of another car, when this one has none.
              ...(!study && studies.length > 0 && { studies }),
            }
          : {
              orders: neighboursOf(article.order),
              lessons: { sheet: translation?.source ?? article.code },
            })}
      />
      {/* DEC-333: the article is the context of the window of Léo. */}
      <LeoPage articleCode={translation?.source ?? article.code} />
    </DetailPage>
  );
}

/** DEC-334: the page of a chevron: a French sheet, or a sheet of the language of a translated page. */
function neighbourOf(
  sheet: GetArticleAnswer['previous'],
  translation?: Translation,
): NeighbourPage | null {
  return sheet && { href: pagePathOf(sheet.code, translation), label: sheet.title };
}

/** The list that a page belongs to: the cars for a model of car, else the sheets of the home page. */
function listOf(
  article: GetArticleAnswer,
  language: ContentLanguage | ForeignLanguage,
  text: Messages,
) {
  return article.contentType === 'vehicle'
    ? {
        href: sectionPath(contentLanguageOf(language), 'vehicles'),
        back: text.vehicles.back,
      }
    : { href: homePathOf(language), back: text.article.back };
}

/**
 * DEC-400: under the illustration of a model of car, what it shows, and that an AI made it. A translated sheet has its
 * title for the text of its illustration: it isn't said twice.
 */
function illustrationCaption(article: GetArticleAnswer, messages: Messages): string | undefined {
  if (article.photo || !article.image) return undefined;
  const { madeByAi } = messages.article;
  const { alt } = article.image;
  return alt === article.title
    ? `${madeByAi.charAt(0).toUpperCase()}${madeByAi.slice(1)}.`
    : `${alt} (${madeByAi}).`;
}

/**
 * PHOTO-03, DEC-250: the image of the header, a link that opens it in large, in a slideshow of one photo. DEC-351: only a
 * photo of the author; an illustration, made by an AI, stays an image.
 */
async function ArticleHeader({ article }: { article: GetArticleAnswer }) {
  const messages = await requestMessages();
  const { photo } = article;
  const image = (
    <HeaderImage
      image={photo ? photoImage(photo) : articleImage(article)}
      whole={photo?.caution !== undefined && photo.caution !== null}
    />
  );
  if (!photo) return image;
  const slide = photoSlide(photo);
  return (
    <PhotoSlideshow photos={[slide]}>
      <Link
        prefetch={false}
        href={slide.src}
        data-photo={slide.name}
        aria-label={messages.article.enlarge}
        style={{ position: 'relative', display: 'block', cursor: 'zoom-in' }}
      >
        {image}
        <ZoomBadge />
      </Link>
    </PhotoSlideshow>
  );
}

function structuredImageOf(
  article: GetArticleAnswer,
  siteUrl: string,
  siteName: string,
): object | undefined {
  if (article.photo) return photoObject(article.photo, siteUrl);
  const header = headerImageOf(article);
  return header ? illustrationObject(header, siteUrl, siteName) : undefined;
}

// TAG-01, DEC-282: an Article (with ImageObject metadata for author photos) and its BreadcrumbList.
function structuredData(
  article: GetArticleAnswer,
  messages: Messages,
  translation?: Translation,
): object {
  const { siteUrl } = readSettings();
  const language = translation?.language ?? 'fr';
  const path = pagePathOf(article.code, translation);
  const url = `${siteUrl}${path}`;
  const header = structuredImageOf(article, siteUrl, messages.site.name);
  const images = [
    ...(header ? [header] : []),
    ...bedDrawingPaths(article, language).map(drawing => `${siteUrl}${drawing}`),
  ];
  const crumbs: BreadcrumbItem[] = [{ name: messages.site.name, path: homePathOf(language) }];
  if (article.contentType === 'vehicle') {
    crumbs.push({
      name: messages.vehicles.title,
      path: sectionPath(contentLanguageOf(language), 'vehicles'),
    });
  } else if (!translation && article.stage && article.stageName) {
    crumbs.push({ name: article.stageName, path: stagePath(article.stage) });
  }
  crumbs.push({ name: article.title, path });
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: article.title,
        description: article.description,
        url,
        mainEntityOfPage: url,
        inLanguage: messages.site.locale,
        ...(images.length > 0 && { image: images.length === 1 ? images[0] : images }),
        datePublished: parisDateTime(article.writtenOn),
        dateModified: parisDateTime(article.updatedOn),
        author: authorOf(siteUrl, messages, staticPathOf(language, 'about')),
        publisher: publisherOf(siteUrl, messages),
        ...methodData(article.method, article.sources),
      },
      // METH-05: the author reviews the French pages only.
      ...reviewNodes(url, translation ? null : article.reviewedOn, {
        name: messages.site.author,
        url: `${siteUrl}${staticPathOf(language, 'about')}`,
      }),
      breadcrumbList(crumbs, siteUrl),
      ...(article.video ? [videoObject(article.video, article, siteUrl)] : []),
    ],
  };
}

function authorOf(siteUrl: string, messages: Messages, aboutPath: string): object {
  return {
    '@type': 'Person',
    name: messages.site.author,
    url: `${siteUrl}${aboutPath}`,
    sameAs: SAME_AS,
  };
}

function publisherOf(siteUrl: string, messages: Messages): object {
  return {
    '@type': 'Organization',
    name: messages.site.name,
    url: siteUrl,
    logo: { '@type': 'ImageObject', url: `${siteUrl}/icon/large` },
    sameAs: SAME_AS,
  };
}
