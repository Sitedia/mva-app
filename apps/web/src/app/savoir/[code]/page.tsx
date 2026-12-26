/**
 * `/savoir/<code>`: a document of the base documentaire (DOC-11, DEC-269). DEC-277: the address of a former document,
 * the code of an entity, leads for good to the document that consolidates it, else to the list of the documents.
 */
import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { STUDY_PREFIX } from '@mva/shared';
import { DocumentRoutePage, documentRouteMetadata } from '@/components/documents/document-page';
import { documentPath } from '@/navigation/paths';

type Properties = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { code } = await params;
  return documentRouteMetadata(code, 'fr');
}

export default async function DocumentCodePage({ params }: Properties) {
  const { code } = await params;
  // STUDY-01: a case study has its own section.
  if (code.startsWith(STUDY_PREFIX)) permanentRedirect(documentPath(code));
  return <DocumentRoutePage code={code} language="fr" />;
}
