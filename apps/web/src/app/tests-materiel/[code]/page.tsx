/**
 * `/tests-materiel/<code>`: the page of a showroom of « Showrooms » (SHOW-08), else the page of the test of one of their
 * products (SHOW-12, DEC-339). The former sheets of the products no showroom shows redirect to their showroom
 * (`next.config.ts`, DEC-242), and any other code answers 404.
 */
import type { Metadata } from 'next';
import { ShowroomRoutePage, showroomRouteMetadata } from '@/components/showrooms/showroom-page';

type Properties = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { code } = await params;
  return showroomRouteMetadata(code, 'fr');
}

export default async function ShowroomCodePage({ params }: Properties) {
  const { code } = await params;
  return <ShowroomRoutePage code={code} language="fr" />;
}
