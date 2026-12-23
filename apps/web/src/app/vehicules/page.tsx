/**
 * `/vehicules` (DEC-282, SEO-05): the hub page of all published vehicle model guides; see `vehicles-page.tsx`.
 */
import { VehiclesPage, vehiclesMetadata } from '@/components/articles/vehicles-page';

export const metadata = vehiclesMetadata('fr');

export default function VehiclesRoutePage() {
  return <VehiclesPage language="fr" />;
}
