/**
 * `/tests-materiel`: « Mes tests matériel » (SECT-02, DEC-448); see `gear-page.tsx`.
 */
import { GearPage, gearMetadata } from '@/components/showrooms/gear-page';

export const metadata = gearMetadata('fr');

export default function FrenchGearPage() {
  return <GearPage language="fr" />;
}
