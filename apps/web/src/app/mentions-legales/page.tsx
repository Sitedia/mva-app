/**
 * The legal notice (`/mentions-legales`, SITE-03).
 */
import { openGraphOf } from '@/seo/open-graph';
import type { Metadata } from 'next';
import { LegalPageView } from '@/components/layout/legal-page-view';
import { LEGAL_NOTICE } from '@/messages/legal.fr';
import { PATHS } from '@/navigation/paths';

export const metadata: Metadata = {
  title: LEGAL_NOTICE.title,
  description: LEGAL_NOTICE.description,
  alternates: { canonical: PATHS.legal },
  openGraph: openGraphOf(PATHS.legal, {
    title: LEGAL_NOTICE.title,
    description: LEGAL_NOTICE.description,
  }),
};

export default function LegalNoticePage() {
  return <LegalPageView page={LEGAL_NOTICE} />;
}
