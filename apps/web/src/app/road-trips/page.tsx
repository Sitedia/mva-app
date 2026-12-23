/**
 * `/road-trips` (RTRIP-01), « Photos des sorties »: the road trips as cards; see `roadtrips-page.tsx`.
 */
import { RoadtripsPage, roadtripsMetadata } from '@/components/travels/roadtrips-page';

export const metadata = roadtripsMetadata('fr');

export default function RoadtripsRoutePage() {
  return <RoadtripsPage language="fr" />;
}
