/**
 * The page of a photo of a road trip, `/photos/<name>` (PHOTO-01, DEC-294), made for Google Images: the photo whole, its
 * caption as its title, its month, its place and its vehicle in clear, the photo in its context (its story), the link
 * to its outing, the photos before and after it; then « Le matériel de la sortie » (the Amazon products of the outing,
 * PHOTO-06) and the other photos of the outing. A photo not to reproduce has its page too (PHOTO-05): its warning and
 * the link to the guide that explains the risk come first, without products nor neighbours. JSON-LD `ImageObject` with
 * its place, its month, its vehicle and its keywords, and a `BreadcrumbList` (PHOTO-07). DEC-303: the same page in a
 * full language, `/<language>/photos/<name>`; the terms of the photos stay French.
 */
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { KEBAB_CASE, type ContentLanguage, type GetPhotoAnswer } from '@mva/shared';
import { readShops } from '@/backend/shops';
import { readSheetSlugs } from '@/backend/translations';
import { getPhoto } from '@/backend/travels';
import { LoadingImage } from '@/components/articles/loading-image';
import { PageActions } from '@/components/articles/page-actions';
import { ProductTile } from '@/components/articles/text-tile';
import { DetailPage } from '@/components/layout/detail-page';
import { Neighbours } from '@/components/layout/neighbours';
import { Section } from '@/components/layout/section';
import { sheetPath } from '@/languages/language-paths';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { travelMessagesOf } from '@/messages/travels';
import { PATHS, photoPagePath, photoPath, roadtripPath, sectionPath } from '@/navigation/paths';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { breadcrumbList } from '@/seo/breadcrumb-json-ld';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';
import { photoObject } from '@/seo/photo-json-ld';
import { readSettings } from '@/settings/settings';
import { PhotoMosaic } from './photo-mosaic';
import { PhotoSlideshow } from './photo-slideshow';
import { photoSlide } from './slides';

async function readPhoto(name: string, language: ContentLanguage): Promise<GetPhotoAnswer | null> {
  return KEBAB_CASE.test(name) ? getPhoto(name, language) : null;
}

/** The title of the page: the caption of the photo, else what it shows. */
function titleOf({ photo }: GetPhotoAnswer): string {
  return photo.caption ?? photo.alt;
}

function descriptionOf({ photo }: GetPhotoAnswer, language: ContentLanguage): string {
  return travelMessagesOf(language).photo.description(photo.story, photo.alt, photo.period);
}

export async function photoMetadata(name: string, language: ContentLanguage): Promise<Metadata> {
  const page = await readPhoto(name, language);
  if (!page) return { robots: { index: false } };
  const { photo } = page;
  const { site } = messagesOf(language);
  const title = titleOf(page);
  const description = descriptionOf(page, language);
  const path = photoPagePath(photo.name, language);
  const images = [
    { url: photoPath(photo.path), width: photo.width, height: photo.height, alt: photo.alt },
  ];
  return {
    title: pageTitle(title, site),
    description,
    ...(photo.keywords.length > 0 && { keywords: photo.keywords }),
    // DEC-325: the same photo in each full language where its page exists.
    alternates: alternatesOf(
      path,
      contentPaths(
        other => photoPagePath(photo.name, other),
        other => page.languages.includes(other),
      ),
    ),
    openGraph: openGraphOf(path, { title, description, images }, {}, site),
    twitter: twitterOf({ title, description, images }, site),
  };
}

export async function PhotoRoutePage({
  name,
  language,
}: {
  name: string;
  language: ContentLanguage;
}) {
  const page = await readPhoto(name, language);
  if (!page) notFound();
  const texts = travelMessagesOf(language).photo;
  const { siteUrl } = readSettings();
  const { photo, roadtrip } = page;
  const [shops, slugs] = await Promise.all([
    page.productLinks.length > 0 ? readShops() : [],
    readSheetSlugs(language),
  ]);
  const facts = [
    { label: texts.period, value: photo.period },
    { label: texts.place, value: photo.place },
    { label: texts.vehicle, value: photo.vehicle },
  ].filter(fact => fact.value !== null);
  return (
    <DetailPage
      measure={{ page: 'photo', slug: photo.name }}
      title={titleOf(page)}
      meta={[photo.period]}
      photo={
        <LoadingImage
          src={photoPath(photo.path)}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes="(min-width: 660px) 620px, 100vw"
          priority
          // PHOTO-01: the photo whole, never cut (the label of a photo not to reproduce stays seen), never higher than
          // the screen.
          style={{
            display: 'block',
            width: 'auto',
            maxWidth: '100%',
            height: 'auto',
            maxHeight: '80vh',
            aspectRatio: 'auto',
            margin: '0 auto',
          }}
        />
      }
      // The title is the caption: under the photo, what it shows.
      caption={photo.caption && photo.alt}
      structuredData={structuredData(page, siteUrl, language)}
    >
      <PageActions
        back={
          roadtrip
            ? { href: roadtripPath(roadtrip.code, language), text: texts.back }
            : {
                href: sectionPath(language, 'roadtrips'),
                text: travelMessagesOf(language).roadtrip.back,
              }
        }
        // DEC-334: the photos before and after it in the order of shooting of its road trip.
        previous={
          page.previous
            ? { href: photoPagePath(page.previous, language), label: texts.previous }
            : null
        }
        next={page.next ? { href: photoPagePath(page.next, language), label: texts.next } : null}
      />
      {photo.caution && (
        <Alert severity="warning" data-mva-section="mise-en-garde">
          {texts.caution(photo.caution.subject)}{' '}
          <Link href={sheetPath(language, photo.caution.article, slugs)}>{texts.cautionLink}</Link>
        </Alert>
      )}
      <Stack component="ul" spacing={0.75} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {facts.map(fact => (
          <li key={fact.label}>
            {fact.label} : {fact.value}
          </li>
        ))}
        {roadtrip && (
          <li>
            {texts.roadtrip} :{' '}
            <Link href={roadtripPath(roadtrip.code, language)}>{roadtrip.title}</Link>
          </li>
        )}
      </Stack>
      {photo.story
        ?.split(/\n\s*\n/)
        .map(paragraph => paragraph.trim())
        .filter(paragraph => paragraph.length > 0)
        .map(paragraph => (
          <Typography key={paragraph.slice(0, 40)} variant="body1">
            {paragraph}
          </Typography>
        ))}
      <Neighbours
        label={texts.neighbours}
        previous={
          page.previous
            ? { href: photoPagePath(page.previous, language), text: texts.previous }
            : null
        }
        next={page.next ? { href: photoPagePath(page.next, language), text: texts.next } : null}
      />
      {page.productLinks.length > 0 && (
        <Section id="photo-gear" title={texts.products} measure="materiel">
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {page.productLinks.map(product => (
              <li key={product.code} data-code={product.code} data-kind="product">
                <ProductTile product={product} shops={shops} place="wall" />
              </li>
            ))}
          </Box>
        </Section>
      )}
      {page.siblings.length > 0 && (
        <Section id="photo-siblings" title={texts.siblings}>
          <PhotoSlideshow photos={page.siblings.map(item => photoSlide(item, language))}>
            <PhotoMosaic photos={page.siblings} language={language} />
          </PhotoSlideshow>
        </Section>
      )}
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        <Link href={PATHS.photoTerms}>{texts.terms}</Link>
      </Typography>
    </DetailPage>
  );
}

// PHOTO-07: the photo for Google Images, with all that the page says of it, and the path to its outing.
function structuredData(page: GetPhotoAnswer, siteUrl: string, language: ContentLanguage): object {
  const { photo, roadtrip } = page;
  const { site } = messagesOf(language);
  const path = photoPagePath(photo.name, language);
  const url = `${siteUrl}${path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...photoObject(photo, siteUrl, language),
        url,
        mainEntityOfPage: url,
        representativeOfPage: true,
        inLanguage: site.locale,
        description: descriptionOf(page, language),
        ...(photo.month && { dateCreated: photo.month }),
        ...(photo.place && { contentLocation: { '@type': 'Place', name: photo.place } }),
        ...(photo.vehicle && { about: { '@type': 'Car', name: photo.vehicle } }),
        ...(photo.keywords.length > 0 && { keywords: photo.keywords.join(', ') }),
        ...(roadtrip && {
          isPartOf: {
            '@type': 'BlogPosting',
            headline: roadtrip.title,
            url: `${siteUrl}${roadtripPath(roadtrip.code, language)}`,
          },
        }),
      },
      breadcrumbList(
        [
          { name: site.name, path: homePathOf(language) },
          {
            name: travelMessagesOf(language).roadtrips.metaTitle,
            path: sectionPath(language, 'roadtrips'),
          },
          ...(roadtrip
            ? [{ name: roadtrip.title, path: roadtripPath(roadtrip.code, language) }]
            : []),
          { name: titleOf(page), path },
        ],
        siteUrl,
      ),
    ],
  };
}
