/**
 * `/savoir/type/<kind>/page/<n>`: a page of the documents of one kind after the first (DOC-10, DEC-287), its own
 * canonical URL without a query (SEO-03). Its page 1 leads to `/savoir/type/<kind>`; an unknown kind, a page past the
 * last, or a segment that isn't a number answers 404.
 */
import type { Metadata } from 'next';
import { DocumentsRoutePage, documentsRouteMetadata } from '@/components/documents/documents-page';

type Properties = { params: Promise<{ kind: string; page: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { kind, page } = await params;
  return documentsRouteMetadata({ language: 'fr', kind, page });
}

export default async function DocumentsKindNumberedPage({ params }: Properties) {
  const { kind, page } = await params;
  return <DocumentsRoutePage language="fr" kind={kind} page={page} />;
}
