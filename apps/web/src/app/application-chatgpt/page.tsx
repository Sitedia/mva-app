/**
 * The terms and the privacy notice of the application in ChatGPT (`/application-chatgpt`, MCPP-09, DEC-298). It names
 * the editor in full, so it stays out of the search engines and of the sitemap.
 */
import type { Metadata } from 'next';
import { LegalPageView } from '@/components/layout/legal-page-view';
import { CHATGPT_APPLICATION } from '@/messages/legal.fr';
import { PATHS } from '@/navigation/paths';

export const metadata: Metadata = {
  title: CHATGPT_APPLICATION.title,
  description: CHATGPT_APPLICATION.description,
  alternates: { canonical: PATHS.chatGptApplication },
  robots: { index: false, follow: true },
};

export default function ChatGptTermsPage() {
  return <LegalPageView page={CHATGPT_APPLICATION} />;
}
