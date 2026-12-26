/**
 * `/vehicules` (DEC-282, SEO-05): the hub page of all published vehicle model guides; see `vehicles-page.tsx`.
 */
import { VehiclesPage, vehiclesMetadata } from '@/components/articles/vehicles-page';

export const metadata = vehiclesMetadata('fr');

type Properties = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function VehiclesRoutePage({ searchParams }: Properties) {
  return <VehiclesPage language="fr" parameters={await searchParams} />;
}
