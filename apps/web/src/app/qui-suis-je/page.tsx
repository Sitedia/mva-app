/**
 * The page « Qui suis-je ? » (`/qui-suis-je`, SECT-03, DEC-190), in French; its translations are under `/<language>`.
 */
import { AboutPage, aboutMetadata } from '@/components/static-pages/about-page';

export const metadata = aboutMetadata('fr');

export default function FrenchAboutPage() {
  return <AboutPage language="fr" />;
}
