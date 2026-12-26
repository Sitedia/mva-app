/**
 * `/savoir/<code>`: a document of the base documentaire (DOC-11, DEC-269). DEC-277: the address of a former document,
 * the code of an entity, leads for good to the document that consolidates it, else to the list of the documents.
 */
import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { DocumentRoutePage, documentRouteMetadata } from '@/components/documents/document-page';
import { readSheetOfFormerStudy } from '@/backend/former-lessons';

type Properties = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { code } = await params;
  return documentRouteMetadata(code, 'fr');
}

export default async function DocumentCodePage({ params }: Properties) {
  const { code } = await params;
  // CAR-02, DEC-412: a former case study leads to the sheet of its car.
  if (code.startsWith('etude-')) permanentRedirect(await readSheetOfFormerStudy(code));
  return <DocumentRoutePage code={code} language="fr" />;
}
