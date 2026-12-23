/**
 * `/savoir/type/<kind>`: the first page of the documents of one kind, lessons, testimonies, or lived experiences
 * (DEC-287), its own canonical URL without a query (SEO-03). An unknown kind answers 404.
 */
import type { Metadata } from 'next';
import { DocumentsRoutePage, documentsRouteMetadata } from '@/components/documents/documents-page';

type Properties = { params: Promise<{ kind: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { kind } = await params;
  return documentsRouteMetadata({ language: 'fr', kind });
}

export default async function DocumentsKindPage({ params }: Properties) {
  const { kind } = await params;
  return <DocumentsRoutePage language="fr" kind={kind} />;
}
