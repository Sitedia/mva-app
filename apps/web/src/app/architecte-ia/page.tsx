/** The page « Architecte IA » (`/architecte-ia`, AUTH-01, DEC-380), in French; its translations are under `/<language>`. */
import { AuthorTextPage, authorTextMetadata } from '@/components/static-pages/author-text-page';

export const metadata = authorTextMetadata('fr', 'architect');

export default function FrenchPage() {
  return <AuthorTextPage language="fr" page="architect" />;
}
