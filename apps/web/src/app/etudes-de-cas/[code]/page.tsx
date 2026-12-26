/** `/etudes-de-cas/<code>`: a case study, a document whose code starts with `etude-` (STUDY-01, DEC-409). */
import type { Metadata } from 'next';
import { STUDY_PREFIX } from '@mva/shared';
import { DocumentRoutePage, documentRouteMetadata } from '@/components/documents/document-page';

type Properties = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { code } = await params;
  return documentRouteMetadata(`${STUDY_PREFIX}${code}`, 'fr');
}

export default async function StudyPage({ params }: Properties) {
  const { code } = await params;
  return <DocumentRoutePage code={`${STUDY_PREFIX}${code}`} language="fr" />;
}
