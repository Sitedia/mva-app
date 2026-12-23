/**
 * `/savoir/<code>`: a document of the base documentaire (DOC-11, DEC-269). DEC-277: the address of a former document,
 * the code of an entity, leads for good to the document that consolidates it, else to the list of the documents.
 */
import type { Metadata } from 'next';
import { DocumentRoutePage, documentRouteMetadata } from '@/components/documents/document-page';

type Properties = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { code } = await params;
  return documentRouteMetadata(code, 'fr');
}

export default async function DocumentCodePage({ params }: Properties) {
  const { code } = await params;
  return <DocumentRoutePage code={code} language="fr" />;
}
