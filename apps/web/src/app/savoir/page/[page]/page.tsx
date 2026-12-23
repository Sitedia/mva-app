/**
 * `/savoir/page/<n>`: a page of the base documentaire after the first (DOC-10), its own canonical URL without a query
 * (SEO-03). `/savoir/page/1` leads to `/savoir`; a page past the last, or not a number, answers 404.
 */
import type { Metadata } from 'next';
import { DocumentsRoutePage, documentsRouteMetadata } from '@/components/documents/documents-page';

type Properties = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { page } = await params;
  return documentsRouteMetadata({ language: 'fr', page });
}

export default async function DocumentsNumberedPage({ params }: Properties) {
  const { page } = await params;
  return <DocumentsRoutePage language="fr" page={page} />;
}
