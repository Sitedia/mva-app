/**
 * `/fiches-pratiques` (LIST-01, DEC-436): the list of the numbered sheets; see `sheets-page.tsx`.
 */
import { SheetsPage, sheetsMetadata } from '@/components/articles/sheets-page';

export const metadata = sheetsMetadata('fr');

/** PAGE-02: the list is regenerated after 60 seconds, as the pages of the articles. */
export const revalidate = 60;

export default function SheetsRoutePage() {
  return <SheetsPage language="fr" />;
}
