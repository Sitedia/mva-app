/** The page « Contact » (`/contact`, CONT-01, DEC-380), in French; its translations are under `/<language>`. */
import { ContactPage, contactMetadata } from '@/components/static-pages/contact-page';

export const metadata = contactMetadata('fr');

export default function FrenchContactPage() {
  return <ContactPage language="fr" />;
}
