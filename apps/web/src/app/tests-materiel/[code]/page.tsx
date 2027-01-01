/**
 * `/tests-materiel/<code>`: the page of the test of a product (SHOW-12, DEC-449); a former page of another product or of a
 * showroom redirects for good (DEC-448), and any other code answers 404.
 */
import type { Metadata } from 'next';
import { ProductRoutePage, productRouteMetadata } from '@/components/showrooms/product-page';

type Properties = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { code } = await params;
  return productRouteMetadata(code, 'fr');
}

export default async function ProductCodePage({ params }: Properties) {
  const { code } = await params;
  return <ProductRoutePage code={code} language="fr" />;
}
