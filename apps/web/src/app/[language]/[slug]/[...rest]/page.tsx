/**
 * The pages under a section of the whole site in a full language, `/<language>/<section>/…` (DEC-303): a document and
 * the pages of the list of the base de connaissances (`/en/knowledge/<code>`, `/en/knowledge/page/2`,
 * `/en/knowledge/type/<kind>`), a road trip, a photo, the test of a product (SHOW-12). They are the
 * pages of the French routes, with the messages and the texts of the language. A language outside the full languages, an unknown section, or an address that
 * names nothing answers 404.
 */
import { isFullLanguage, type FullLanguage } from '@mva/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocumentRoutePage, documentRouteMetadata } from '@/components/documents/document-page';
import { DocumentsRoutePage, documentsRouteMetadata } from '@/components/documents/documents-page';
import { ProductRoutePage, productRouteMetadata } from '@/components/showrooms/product-page';
import { PhotoRoutePage, photoMetadata } from '@/components/travels/photo-page';
import { RoadtripRoutePage, roadtripMetadata } from '@/components/travels/roadtrip-page';
import { sectionOf } from '@/languages/language-paths';
import { detailCodeOf, knowledgeRouteOf } from '@/languages/section-routes';
import type { SectionKey } from '@/messages/fr';

type Parameters = Record<string, string | string[] | undefined>;
type Properties = {
  params: Promise<{ language: string; slug: string; rest: string[] }>;
  searchParams: Promise<Parameters>;
};

type Route = { language: FullLanguage; section: SectionKey; rest: string[] };

async function routeOf(params: Properties['params']): Promise<Route | null> {
  const { language, slug, rest } = await params;
  if (!isFullLanguage(language)) return null;
  const section = sectionOf(language, slug);
  return section ? { language, section, rest } : null;
}

export async function generateMetadata({ params, searchParams }: Properties): Promise<Metadata> {
  const route = await routeOf(params);
  const none = { robots: { index: false } };
  if (!route) return none;
  const { language, section, rest } = route;
  if (section === 'knowledge') {
    const knowledge = knowledgeRouteOf(rest);
    if (knowledge?.type === 'document') return documentRouteMetadata(knowledge.code, language);
    if (knowledge?.type === 'list') {
      return documentsRouteMetadata({
        language,
        page: knowledge.page,
        kind: knowledge.kind,
        parameters: await searchParams,
      });
    }
    return none;
  }
  const code = detailCodeOf(rest);
  if (!code) return none;
  if (section === 'roadtrips') return roadtripMetadata(code, language);
  if (section === 'photos') return photoMetadata(code, language);
  if (section === 'gear') return productRouteMetadata(code, language);
  return none;
}

export default async function SectionDetailPage({ params, searchParams }: Properties) {
  const route = await routeOf(params);
  if (!route) notFound();
  const { language, section, rest } = route;
  if (section === 'knowledge') {
    const knowledge = knowledgeRouteOf(rest);
    if (knowledge?.type === 'document') {
      return <DocumentRoutePage code={knowledge.code} language={language} />;
    }
    if (knowledge?.type === 'list') {
      return (
        <DocumentsRoutePage
          language={language}
          page={knowledge.page}
          kind={knowledge.kind}
          parameters={await searchParams}
        />
      );
    }
    notFound();
  }
  const code = detailCodeOf(rest);
  if (!code) notFound();
  if (section === 'roadtrips') return <RoadtripRoutePage code={code} language={language} />;
  if (section === 'photos') return <PhotoRoutePage name={code} language={language} />;
  if (section === 'gear') return <ProductRoutePage code={code} language={language} />;
  notFound();
}
