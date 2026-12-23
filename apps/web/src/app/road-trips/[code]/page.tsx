/**
 * `/road-trips/<code>`: the page of a road trip (RTRIP-02), laid out as an article (DEC-179); see `roadtrip-page.tsx`.
 */
import type { Metadata } from 'next';
import { RoadtripRoutePage, roadtripMetadata } from '@/components/travels/roadtrip-page';

type Properties = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { code } = await params;
  return roadtripMetadata(code, 'fr');
}

export default async function RoadtripPage({ params }: Properties) {
  const { code } = await params;
  return <RoadtripRoutePage code={code} language="fr" />;
}
