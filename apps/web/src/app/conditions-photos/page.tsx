/**
 * The terms of use of the photos (`/conditions-photos`, GAL-04): all rights reserved, and how to ask for a use.
 * The `license` of the `ImageObject` of every photo leads here (GAL-03).
 */
import { openGraphOf } from '@/seo/open-graph';
import type { Metadata } from 'next';
import { LegalPageView } from '@/components/layout/legal-page-view';
import { PHOTO_TERMS } from '@/messages/travels.fr';
import { PATHS } from '@/navigation/paths';

export const metadata: Metadata = {
  title: PHOTO_TERMS.title,
  description: PHOTO_TERMS.description,
  alternates: { canonical: PATHS.photoTerms },
  openGraph: openGraphOf(PATHS.photoTerms, {
    title: PHOTO_TERMS.title,
    description: PHOTO_TERMS.description,
  }),
};

export default function PhotoTermsPage() {
  return <LegalPageView page={PHOTO_TERMS} />;
}
