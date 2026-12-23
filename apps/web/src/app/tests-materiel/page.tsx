/**
 * `/tests-materiel`: the page of the showrooms (SECT-02); see `showrooms-page.tsx`.
 */
import { ShowroomsPage, showroomsMetadata } from '@/components/showrooms/showrooms-page';

export const metadata = showroomsMetadata('fr');

export default function GearPage() {
  return <ShowroomsPage language="fr" />;
}
