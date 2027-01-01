/**
 * `/tests-materiel/<code>`: a former showroom, or the former page of a product (DEC-448), which redirects for good; any
 * other code answers 404.
 */
import { redirectFormerGear } from '@/components/showrooms/gear-page';

type Properties = { params: Promise<{ code: string }> };

export default async function FormerGearPage({ params }: Properties) {
  const { code } = await params;
  return redirectFormerGear(code, 'fr');
}
