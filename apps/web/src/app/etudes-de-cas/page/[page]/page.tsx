/** `/etudes-de-cas/page/<n>`: a page of the case studies after the first (STUDY-01, DEC-409). */
import type { Metadata } from 'next';
import { DocumentsRoutePage, documentsRouteMetadata } from '@/components/documents/documents-page';

type Properties = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { page } = await params;
  return documentsRouteMetadata({ language: 'fr', kind: 'etude', page });
}

export default async function StudiesNumberedPage({ params }: Properties) {
  const { page } = await params;
  return <DocumentsRoutePage language="fr" kind="etude" page={page} />;
}
