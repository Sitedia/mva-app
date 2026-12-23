/**
 * `/photos/<name>`: the page of a photo of a road trip (PHOTO-01, DEC-294), made for Google Images; see
 * `photo-page.tsx`.
 */
import type { Metadata } from 'next';
import { PhotoRoutePage, photoMetadata } from '@/components/travels/photo-page';

type Properties = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { name } = await params;
  return photoMetadata(name, 'fr');
}

export default async function PhotoPage({ params }: Properties) {
  const { name } = await params;
  return <PhotoRoutePage name={name} language="fr" />;
}
