/**
 * `/savoir`: the base documentaire (DOC-09, DEC-269), its first page of documents; `?q=` shows the results of its
 * search, never indexed, canonical to `/savoir` (SEO-03).
 */
import type { Metadata } from 'next';
import { DocumentsRoutePage, documentsRouteMetadata } from '@/components/documents/documents-page';

type Properties = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Properties): Promise<Metadata> {
  return documentsRouteMetadata({ language: 'fr', parameters: await searchParams });
}

export default async function DocumentsListPage({ searchParams }: Properties) {
  return <DocumentsRoutePage language="fr" parameters={await searchParams} />;
}
