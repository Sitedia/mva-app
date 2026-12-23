/**
 * « Ma liste », `/ma-liste` (GLIST-02, DEC-330), in French; its translations are under `/<language>`.
 */
import { GearListPage, gearListMetadata } from '@/components/gear-list/gear-list-page';

export const metadata = gearListMetadata('fr');

export default function FrenchGearListPage() {
  return <GearListPage language="fr" />;
}
