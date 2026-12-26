/**
 * The page of a document of the base documentaire, `/savoir/<code>` (DOC-11, DOC-12, DEC-269), laid out as a sheet
 * (DEC-334): its name over its date, the link to its list and the sheet that a lesson deepens (DEC-287), the photo of the
 * author at its head (DOC-16, DEC-338), its short answer in a box of the secondary color, the lived
 * experience of the author that opens a lesson (DOC-20), its sections, the list of
 * the gear after the first one when its text shows no product (DOC-17), then its folded panels, « Sécurité », « Témoignages », « Notions
 * liées » and « Sources », its notice, « Sauvegarder », and « Continuer la lecture ». A page of testimonies or of lived
 * experiences shows them all, after its sections. DEC-303: the same pages in a full language, under
 * `/<language>/knowledge/<code>`, in the language of the document. STUDY-02, DEC-409: a case study has no image at its
 * head: its introduction, then the video of the traveller, then its chapters.
 */
import { panelSx } from '@/components/articles/prose';
import { pageTitle } from '@/seo/page-title';
import { SHARE_IMAGE, openGraphOf, twitterOf } from '@/seo/open-graph';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import { methodData, reviewNodes } from '@/seo/method-json-ld';
import { SAME_AS } from '@/seo/profiles';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { markdownAlternate } from '@/seo/markdown-path';
import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import {
  frenchCodeOf,
  isSlugOf,
  type ContentLanguage,
  type DocumentKind,
  type GetDocumentAnswer,
  type Shop,
} from '@mva/shared';
import { sheetsAfterLesson } from '@/articles/sheets';
import { ArticleBody, QuoteLine } from '@/components/articles/article-body';
import { HeaderImage } from '@/components/articles/header-image';
import { KitTile } from '@/components/articles/text-tile';
import { articleImage, photoImage } from '@/components/cards/card-items';
import { VideoFacade } from '@/components/articles/video-facade';
import { momentOf, videoObject, videoPageObject } from '@/components/articles/video-object';
import { LegalNotice } from '@/components/articles/legal-notice';
import { NextReads } from '@/components/articles/next-reads';
import { PageActions } from '@/components/articles/page-actions';
import { SafetySign } from '@/components/articles/safety-sign';
import { LeoPage } from '@/components/chat/leo-provider';
import { MethodPanel, MethodText } from '@/components/chat/method';
import {
  SOURCES_ID,
  SafetyPanel,
  SourcesPanel,
  TestimoniesPanel,
} from '@/components/chat/page-panels';
import type { TextTiles } from '@/components/articles/markdown-content';
import { listAllArticles } from '@/backend/articles';
import { getDocument } from '@/backend/documents';
import { readShops } from '@/backend/shops';
import { readSheetOfFormerLesson } from '@/backend/former-lessons';
import { readSheetSlugs } from '@/backend/translations';
import { listPhotos } from '@/backend/travels';
import type { MethodPageKind } from '@/text/method-sentence';
import { DetailPage } from '@/components/layout/detail-page';
import { Fold, FoldLine, Folds } from '@/components/layout/fold';
import { Section } from '@/components/layout/section';
import { lessonTestimonies } from '@/components/testimonies/page-testimonies';
import { PhotoMosaic } from '@/components/travels/photo-mosaic';
import { PhotoSlideshow } from '@/components/travels/photo-slideshow';
import { photoSlide } from '@/components/travels/slides';
import { sheetPath, staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { homePathOf } from '@/languages/languages';
import { PATHS, documentPath, photoPath, sectionPath } from '@/navigation/paths';
import { readSettings } from '@/settings/settings';
import { localDate } from '@/text/dates';
import { documentChapters, hrefOf, linkedDocumentPath, testimonyBlocks } from './document-chapters';

/** DOC-11, SEO-03: the canonical URL is the page itself; a document that isn't indexable carries noindex. */
export function documentMetadata(
  document: GetDocumentAnswer,
  language: ContentLanguage = 'fr',
): Metadata {
  const { site } = messagesOf(language);
  const path = documentPath(document.code, language);
  return {
    title: pageTitle(document.title, site),
    description: document.description,
    // DEC-325: the same document in each full language where its page exists.
    alternates: {
      ...alternatesOf(
        path,
        contentPaths(
          // DEC-383: under its slug in each language.
          other => documentPath(document.slugs[other] ?? document.code, other),
          other => document.languages.includes(other),
        ),
      ),
      // SEO-10: the page of a video has no Markdown version.
      ...(document.kind !== 'video' && markdownAlternate(path)),
    },
    ...(!document.indexable && { robots: { index: false, follow: true } }),
    openGraph: openGraphOf(
      path,
      { title: document.title, description: document.description },
      { modifiedTime: document.updatedOn },
      site,
    ),
    twitter: twitterOf({ title: document.title, description: document.description }, site),
  };
}

/** DOC-11: the metadata of `/savoir/<code>`, noindex for an unknown code, which redirects. */
export async function documentRouteMetadata(
  code: string,
  language: ContentLanguage,
): Promise<Metadata> {
  const document = await getDocument(code, language);
  return document ? documentMetadata(document, language) : { robots: { index: false } };
}

/**
 * DOC-11, DEC-277: the page of `/savoir/<code>`; the address of a former document, the code of an entity, leads for
 * good to the document that consolidates it, else to the list of the documents. DEC-374: before them, the address of a
 * lesson that a sheet took over leads to that sheet, in the language of the page. DEC-384: the address of the document
 * in another language leads to it at once, without reading the list of the sheets.
 */
export async function DocumentRoutePage({
  code,
  language,
}: {
  code: string;
  language: ContentLanguage;
}) {
  const [document, shops] = await Promise.all([getDocument(code, language), readShops()]);
  if (document && document.code !== code && isSlugOf(document, code)) {
    permanentRedirect(documentPath(document.code, language));
  }
  if (document?.code !== code) {
    const sheet = await readSheetOfFormerLesson(code, language);
    if (sheet) permanentRedirect(sheet);
  }
  if (!document) permanentRedirect(sectionPath(language, 'knowledge'));
  if (document.code !== code) permanentRedirect(documentPath(document.code, language));
  return <DocumentPage document={document} shops={shops} language={language} />;
}

export async function DocumentPage({
  document,
  shops,
  language = 'fr',
}: {
  document: GetDocumentAnswer;
  shops: Shop[];
  language?: ContentLanguage;
}) {
  const messages = messagesOf(language);
  const text = messages.documents;
  const slugs = await readSheetSlugs(language);
  const links = { language, slugs, untranslated: document.untranslatedLinks };
  const isStudy = document.kind === 'etude';
  const list = sectionPath(language, 'knowledge');
  const tiles = isStudy ? await sheetTiles(document) : null;
  const studied = (document.study?.photos ?? []).flatMap(name => tiles?.photos?.get(name) ?? []);
  const testimonies = lessonTestimonies(document, links);
  return (
    <DetailPage
      measure={{ page: 'document', slug: frenchCodeOf(document) }}
      title={document.name}
      meta={[
        <time key="date" dateTime={document.updatedOn}>
          {localDate(document.updatedOn, messages.site.locale)}
        </time>,
      ]}
      photo={
        // VIDEO-04, DEC-359: the video opens its page, its thumbnail for illustration.
        document.kind === 'video' && document.video ? (
          <VideoFacade video={document.video} title={document.title} />
        ) : (
          headerOf(document)
        )
      }
      structuredData={structuredData(document, language)}
    >
      {document.goal && (
        <Typography component="p" sx={goalSx}>
          {document.goal}
        </Typography>
      )}
      {/* VIDEO-06, DEC-359: a video not to reproduce says so, with the sheet of its risk. */}
      {document.caution && (
        <Link href={sheetPath(language, document.caution.article, slugs)} sx={{ fontSize: 15 }}>
          {messages.article.videoCaution(document.caution.subject)}
        </Link>
      )}
      <ArticleBody
        chapters={documentChapters(document, language)}
        productLinks={document.products}
        {...(tiles && { tiles })}
        actions={
          <>
            <PageActions
              back={
                isStudy
                  ? { href: PATHS.studies, text: text.backToStudies }
                  : { href: list, text: text.back }
              }
              // DOC-11: the lesson before and the page after it in the path of its pillar.
              previous={
                document.previous && {
                  href: hrefOf(document.previous, links),
                  label: document.previous.name,
                }
              }
              next={{ href: hrefOf(document.next, links), label: document.next.name }}
            />
            <SafetySign messages={messages.safetySign} reasons={messages.markdown.safetyReasons} />
          </>
        }
        afterFirstChapter={
          <>
            {document.video && document.kind !== 'video' && (
              <VideoFacade video={document.video} title={document.title} />
            )}
            {/* STUDY-02: the photos that the study reads. */}
            {studied.length > 0 && (
              <PhotoSlideshow photos={studied.map(photo => photoSlide(photo, language))}>
                <PhotoMosaic photos={studied} language={language} />
              </PhotoSlideshow>
            )}
            <Strengths lines={document.study?.strengths ?? []} title={text.strengths} />
            {/* DOC-17: the list of the gear of the author when the text shows no product. */}
            {document.fallbackKit && <KitTile kit={document.fallbackKit} shops={shops} />}
          </>
        }
      />
      {document.kind === 'video' && <Transcript document={document} language={language} />}
      {(document.kind === 'temoignages' || document.kind === 'vecus') && (
        <AllTestimonies document={document} language={language} />
      )}
      <MethodText
        page={METHOD_PAGES[document.kind]}
        language={language}
        method={document.method}
        testimonies={testimonies}
        sources={document.sources}
        reviewedOn={document.reviewedOn}
        observations={document.study?.observations}
      />
      <Folds>
        <MethodPanel method={document.method} />
        <SafetyPanel warnings={document.safety} />
        {(document.kind === 'lecon' || isStudy) && (
          <TestimoniesPanel
            testimonies={testimonies}
            more={document.themeLinks.map(link => ({
              href: linkedDocumentPath(link.code, links),
              text: text.themeLink(link.name, link.count),
            }))}
          />
        )}
        {document.related.length > 0 && (
          <Fold title={text.related} count={document.related.length} panel="related">
            {document.related.map(link => (
              <FoldLine key={link.code}>
                <Link href={hrefOf(link, links)}>{link.name}</Link>
                {link.description && (
                  <>
                    <br />
                    {link.description}
                  </>
                )}
              </FoldLine>
            ))}
          </Fold>
        )}
        <SourcesPanel
          sources={document.sources}
          products={document.products.filter(product => product.url)}
          shops={shops}
        />
      </Folds>
      <LegalNotice />
      {/* DEC-399: the sheet that the document deepens, the complete gear list, then the lessons that follow it. */}
      <NextReads
        language={language}
        orders={sheetsAfterLesson(document.pillar.order)}
        lessons={{ sheet: document.pillar.slug, except: document.code }}
      />
      {/* DEC-333, DOC-14: the document is the context of the window of Léo. */}
      <LeoPage articleCode={frenchCodeOf(document)} />
    </DetailPage>
  );
}

/** STUDY-02, DEC-411: what the conversion does well, in the box of a short answer. */
function Strengths({ lines, title }: { lines: string[]; title: string }) {
  if (lines.length === 0) return null;
  return (
    <aside>
      <strong>{title}</strong>
      <ul>
        {lines.map(line => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </aside>
  );
}

/** METH-01, STUDY-02: how the method of a page names it. */
const METHOD_PAGES: Record<DocumentKind, MethodPageKind> = {
  lecon: 'lesson',
  etude: 'study',
  temoignages: 'page',
  vecus: 'page',
  video: 'page',
};

/** STUDY-02: the sheets that a case study names alone on a line, as tiles (TILE-01). */
async function sheetTiles(document: GetDocumentAnswer): Promise<TextTiles> {
  const text = document.sections.map(section => section.content ?? '').join('\n');
  const [articles, photos] = await Promise.all([listAllArticles('guide'), listPhotos(true, 'fr')]);
  return {
    articles: articles.filter(article => text.includes(`](/${article.code})`)),
    kits: [],
    photos: new Map(photos.items.map(photo => [photo.name, photo])),
  };
}

/** DOC-16: the photo of the author at the head of the page, else the illustration of its car, else nothing. */
function headerOf(document: GetDocumentAnswer) {
  if (document.kind === 'etude') return null;
  if (document.photo) return <HeaderImage image={photoImage(document.photo)} />;
  if (document.image) return <HeaderImage image={articleImage(document)} />;
  return null;
}

/**
 * The short answer of a lesson, in the letters of its paragraphs (DEC-334); DEC-338: in a pale box of the secondary
 * color, ruled on its left, its only color with the chips.
 */
const goalSx = {
  fontSize: 16,
  lineHeight: 1.65,
  m: 0,
  ...panelSx,
} as const;

/** DEC-287: the testimonies of a page of testimonies or of lived experiences, whole, one under the other. */
function AllTestimonies({
  document,
  language,
}: {
  document: GetDocumentAnswer;
  language: ContentLanguage;
}) {
  const text = messagesOf(language).documents;
  return (
    <Section
      id="temoignages"
      title={document.kind === 'vecus' ? text.experiencesTitle : text.testimoniesTitle}
      measure="temoignages"
    >
      <Stack component="ul" spacing={3} sx={{ m: 0, p: 0, listStyle: 'none', fontSize: 16 }}>
        {testimonyBlocks(document).map((block, index) => (
          <li key={index}>
            <QuoteLine block={block} sourcesId={SOURCES_ID} />
          </li>
        ))}
      </Stack>
    </Section>
  );
}

/** VIDEO-04, DEC-359: the transcript of the video, passage by passage, each under its moment and its chapter. */
function Transcript({
  document,
  language,
}: {
  document: GetDocumentAnswer;
  language: ContentLanguage;
}) {
  const text = messagesOf(language).documents;
  return (
    <Section id="transcription" title={text.transcriptTitle} measure="transcription">
      <Stack spacing={3} sx={{ fontSize: 16 }}>
        {document.transcript.map(part => (
          <div key={part.start}>
            <Typography component="h3" sx={{ fontSize: 17, fontWeight: 500, mb: 1 }}>
              {momentOf(part.start)} · {part.title}
            </Typography>
            {part.text.split(/\n{2,}/).map((paragraph, index) => (
              <Typography
                key={index}
                component="p"
                sx={{ fontSize: 16, lineHeight: 1.65, mt: 0, mb: 1.5 }}
              >
                {paragraph}
              </Typography>
            ))}
          </div>
        ))}
      </Stack>
    </Section>
  );
}

// SEO-02, DEC-282: an Article by the author of the site, with its BreadcrumbList; DEC-287: a page of testimonies or of
// lived experiences is a CollectionPage of their quotations instead.

function structuredData(document: GetDocumentAnswer, language: ContentLanguage): object {
  const { siteUrl } = readSettings();
  const messages = messagesOf(language);
  const path = documentPath(document.code, language);
  const url = `${siteUrl}${path}`;
  const lesson =
    document.kind === 'lecon' || document.kind === 'etude'
      ? articleOf(document, url, language)
      : collectionOf(document, url, language);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      // VIDEO-04, DEC-359: the page of a video is its VideoObject, with its key moments and its transcript.
      document.kind === 'video' && document.video
        ? videoPageObject(document.video, document, document.transcript, siteUrl)
        : { ...lesson, ...methodData(document.method, document.sources) },
      // METH-05: the author reviews the French pages only.
      ...reviewNodes(url, language === 'fr' ? document.reviewedOn : null, {
        name: messages.site.author,
        url: `${siteUrl}${staticPathOf(language, 'about')}`,
      }),
      breadcrumbList(
        [
          { name: messages.site.name, path: homePathOf(language) },
          document.kind === 'etude'
            ? { name: messages.documents.studies, path: PATHS.studies }
            : { name: messages.documents.title, path: sectionPath(language, 'knowledge') },
          { name: document.name, path },
        ],
        siteUrl,
      ),
      // STUDY-02: the video of another traveller has no structured data of its own.
      ...(document.video && document.kind !== 'video' && document.kind !== 'etude'
        ? [videoObject(document.video, document, siteUrl)]
        : []),
    ],
  };
}

function articleOf(document: GetDocumentAnswer, url: string, language: ContentLanguage): object {
  const { siteUrl } = readSettings();
  const { site } = messagesOf(language);
  return {
    '@type': 'Article',
    headline: document.title,
    description: document.description,
    url,
    mainEntityOfPage: url,
    inLanguage: site.locale,
    // SEO-02, DEC-271: a document has no date of writing of its own; it is published as it is computed.
    datePublished: document.updatedOn,
    dateModified: document.updatedOn,
    // DOC-16: the photo of its header, else the image of the site.
    image: `${siteUrl}${document.photo ? photoPath(document.photo.path) : SHARE_IMAGE.url}`,
    author: {
      '@type': 'Person',
      name: site.author,
      url: `${siteUrl}${staticPathOf(language, 'about')}`,
      sameAs: SAME_AS,
    },
    publisher: {
      '@type': 'Organization',
      name: site.name,
      url: siteUrl,
      logo: { '@type': 'ImageObject', url: `${siteUrl}/icon/large` },
    },
  };
}

/**
 * DEC-287, as TESTI-13 did for the former sheets of testimonies: a `CollectionPage` whose main entity is the list of
 * its quotations, each with its author and, for another traveller, its source; never a `Review` nor a rating.
 */
function collectionOf(document: GetDocumentAnswer, url: string, language: ContentLanguage): object {
  const { siteUrl } = readSettings();
  const { site } = messagesOf(language);
  return {
    '@type': 'CollectionPage',
    name: document.title,
    description: document.description,
    url,
    inLanguage: site.locale,
    dateModified: document.updatedOn,
    isPartOf: { '@type': 'WebSite', name: site.name, url: siteUrl },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: document.testimonies.length,
      itemListElement: document.testimonies.map((testimony, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Quotation',
          text: testimony.content,
          creator: {
            '@type': 'Person',
            name: testimony.own ? site.author : testimony.author,
          },
          ...(!testimony.own && testimony.url && { isBasedOn: testimony.url }),
        },
      })),
    },
  };
}
