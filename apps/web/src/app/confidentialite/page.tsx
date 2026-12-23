/**
 * The privacy notice (`/confidentialite`, SITE-04), in French, the version that is authoritative; its translations are
 * under `/<language>`.
 */
import { PrivacyPage, privacyMetadata } from '@/components/static-pages/privacy-page';

export const metadata = privacyMetadata('fr');

export default function FrenchPrivacyPage() {
  return <PrivacyPage language="fr" />;
}
