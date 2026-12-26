/** `/etudes-de-cas`: the list of the case studies (STUDY-01, DEC-409). */
import type { Metadata } from 'next';
import { DocumentsRoutePage, documentsRouteMetadata } from '@/components/documents/documents-page';

export async function generateMetadata(): Promise<Metadata> {
  return documentsRouteMetadata({ language: 'fr', kind: 'etude' });
}

export default function StudiesPage() {
  return <DocumentsRoutePage language="fr" kind="etude" />;
}
