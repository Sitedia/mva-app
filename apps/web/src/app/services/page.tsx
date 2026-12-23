/** The page « Services » (`/services`, AUTH-01, DEC-380), in French; its translations are under `/<language>`. */
import { AuthorTextPage, authorTextMetadata } from '@/components/static-pages/author-text-page';

export const metadata = authorTextMetadata('fr', 'services');

export default function FrenchPage() {
  return <AuthorTextPage language="fr" page="services" />;
}
