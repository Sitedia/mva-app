/**
 * A page of a language, `/<language>/<slug>` (TRANS-08, DEC-299): one of its static pages, named by the slugs of
 * its messages (the pages of the author, the page of Léo, « Ma liste »,
 * « Vérifier mon aménagement », the privacy notice), else a translated sheet, read by
 * `get-translation`. DEC-303: in a language where the whole site is translated, a slug may also name a section, whose
 * list is this page (`/en/knowledge`, `/en/road-trips`, `/en/vehicles`, `/en/gear`; `/en/photos` leads to the road
 * trips) and whose other pages are `[...rest]`. An unknown language or slug answers 404. French has no prefix: its
 * pages keep their own routes.
 */
import {
  isForeignLanguage,
  isFullLanguage,
  type ForeignLanguage,
  type FullLanguage,
} from '@mva/shared';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getTranslation, listTranslations } from '@/backend/translations';
import { ArticlePage, articleMetadata } from '@/components/articles/article-page';
import { SheetsPage, sheetsMetadata } from '@/components/articles/sheets-page';
import { VehiclesPage, vehiclesMetadata } from '@/components/articles/vehicles-page';
import { DocumentsRoutePage, documentsRouteMetadata } from '@/components/documents/documents-page';
import { ShowroomsPage, showroomsMetadata } from '@/components/showrooms/showrooms-page';
import { GearListPage, gearListMetadata } from '@/components/gear-list/gear-list-page';
import { LayoutCheckPage, layoutCheckMetadata } from '@/components/layout-check/layout-check-page';
import { AboutPage, aboutMetadata } from '@/components/static-pages/about-page';
import {
  AuthorTextPage,
  authorTextMetadata,
  isAuthorTextPage,
} from '@/components/static-pages/author-text-page';
import { ContactPage, contactMetadata } from '@/components/static-pages/contact-page';
import { ChatPage, chatMetadata } from '@/components/static-pages/chat-page';
import { PrivacyPage, privacyMetadata } from '@/components/static-pages/privacy-page';
import { RoadtripsPage, roadtripsMetadata } from '@/components/travels/roadtrips-page';
import { sectionOf, staticPageOf, type StaticPage } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import type { SectionKey } from '@/messages/fr';
import { sectionPath } from '@/navigation/paths';
import { sheetPaths } from '@/seo/alternates';

type Parameters = Record<string, string | string[] | undefined>;
type Properties = {
  params: Promise<{ language: string; slug: string }>;
  searchParams: Promise<Parameters>;
};

type Page =
  | { kind: 'static'; language: ForeignLanguage; page: StaticPage }
  | { kind: 'section'; language: FullLanguage; section: SectionKey }
  | { kind: 'sheet'; language: ForeignLanguage; slug: string };

async function pageOf(params: Properties['params']): Promise<Page | null> {
  const { language, slug } = await params;
  if (!isForeignLanguage(language)) return null;
  const page = staticPageOf(language, slug);
  if (page) return { kind: 'static', language, page };
  if (isFullLanguage(language)) {
    const section = sectionOf(language, slug);
    if (section) return { kind: 'section', language, section };
  }
  return { kind: 'sheet', language, slug };
}

export async function generateMetadata({ params, searchParams }: Properties): Promise<Metadata> {
  const page = await pageOf(params);
  if (!page) return { robots: { index: false } };
  if (page.kind === 'static') {
    if (page.page === 'sheets') return sheetsMetadata(page.language);
    if (page.page === 'about') return aboutMetadata(page.language);
    if (page.page === 'contact') return contactMetadata(page.language);
    if (isAuthorTextPage(page.page)) return authorTextMetadata(page.language, page.page);
    if (page.page === 'privacy') return privacyMetadata(page.language);
    if (page.page === 'gearList') return gearListMetadata(page.language);
    if (page.page === 'layoutCheck') return layoutCheckMetadata(page.language);
    return chatMetadata(page.language, await searchParams);
  }
  if (page.kind === 'section') return sectionMetadata(page, await searchParams);
  const translation = await getTranslation(page.language, page.slug);
  return translation
    ? articleMetadata(
        translation,
        sheetPaths(translation.source, await listTranslations()),
        messagesOf(page.language),
        { language: page.language, source: translation.source },
      )
    : { robots: { index: false } };
}

function sectionMetadata(
  { language, section }: { language: FullLanguage; section: SectionKey },
  parameters: Parameters,
): Metadata | Promise<Metadata> {
  switch (section) {
    case 'knowledge': {
      return documentsRouteMetadata({ language, parameters });
    }
    case 'roadtrips': {
      return roadtripsMetadata(language);
    }
    case 'vehicles': {
      return vehiclesMetadata(language);
    }
    case 'gear': {
      return showroomsMetadata(language);
    }
    case 'photos': {
      return { robots: { index: false } };
    }
  }
}

export default async function LanguagePage({ params, searchParams }: Properties) {
  const page = await pageOf(params);
  if (!page) notFound();
  if (page.kind === 'static') {
    if (page.page === 'sheets') return <SheetsPage language={page.language} />;
    if (page.page === 'about') return <AboutPage language={page.language} />;
    if (page.page === 'contact') return <ContactPage language={page.language} />;
    if (isAuthorTextPage(page.page))
      return <AuthorTextPage language={page.language} page={page.page} />;
    if (page.page === 'privacy') return <PrivacyPage language={page.language} />;
    if (page.page === 'gearList') return <GearListPage language={page.language} />;
    if (page.page === 'layoutCheck') return <LayoutCheckPage language={page.language} />;
    return <ChatPage language={page.language} parameters={await searchParams} />;
  }
  if (page.kind === 'section') {
    return (
      <SectionPage
        language={page.language}
        section={page.section}
        parameters={await searchParams}
      />
    );
  }
  const translation = await getTranslation(page.language, page.slug);
  if (!translation) notFound();
  return (
    <ArticlePage
      article={translation}
      translation={{ language: page.language, source: translation.source }}
    />
  );
}

/** DEC-303: the list of a section; `/en/photos` has no page of its own, as `/photos` in French. */
function SectionPage({
  language,
  section,
  parameters,
}: {
  language: FullLanguage;
  section: SectionKey;
  parameters: Parameters;
}) {
  switch (section) {
    case 'knowledge': {
      return <DocumentsRoutePage language={language} parameters={parameters} />;
    }
    case 'roadtrips': {
      return <RoadtripsPage language={language} />;
    }
    case 'vehicles': {
      return <VehiclesPage language={language} parameters={parameters} />;
    }
    case 'gear': {
      return <ShowroomsPage language={language} />;
    }
    case 'photos': {
      return permanentRedirect(sectionPath(language, 'roadtrips'));
    }
  }
}
