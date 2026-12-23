/**
 * The privacy notice (`/confidentialite`, SITE-04), which ends with the choice of the visitor on the measure of the
 * audience (ANA-05), and « Gérer les cookies » (ANA-08, DEC-334). DEC-299: a translation says at its top that it is given for information, the French notice being
 * authoritative, and links to it.
 */
import Alert from '@mui/material/Alert';
import Link from '@mui/material/Link';
import type { Language } from '@mva/shared';
import type { Metadata } from 'next';
import { LegalPageView } from '@/components/layout/legal-page-view';
import { MeasureChoice } from '@/components/measure/measure-choice';
import { ConsentLink } from '@/components/analytics/consent-link';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { PATHS } from '@/navigation/paths';
import { alternatesOf, staticPaths } from '@/seo/alternates';
import { openGraphOf } from '@/seo/open-graph';

export function privacyMetadata(language: Language): Metadata {
  const messages = messagesOf(language);
  const { page } = messages.privacy;
  const path = staticPathOf(language, 'privacy');
  return {
    title: page.title,
    description: page.description,
    alternates: alternatesOf(path, staticPaths('privacy')),
    openGraph: openGraphOf(
      path,
      { title: page.title, description: page.description },
      undefined,
      messages.site,
    ),
  };
}

export function PrivacyPage({ language }: { language: Language }) {
  const privacy = messagesOf(language).privacy;
  const notice = language !== 'fr' && (
    <Alert severity="info">
      {privacy.translationNotice} <Link href={PATHS.privacy}>{privacy.frenchVersion}</Link>
    </Alert>
  );
  return (
    <LegalPageView page={privacy.page} before={notice}>
      <MeasureChoice />
      <ConsentLink />
    </LegalPageView>
  );
}
