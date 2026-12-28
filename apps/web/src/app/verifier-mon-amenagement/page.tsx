/**
 * « Vérifier mon aménagement », `/verifier-mon-amenagement` (CHECK-01, DEC-418), in French; its translations are under
 * `/<language>`.
 */
import { LayoutCheckPage, layoutCheckMetadata } from '@/components/layout-check/layout-check-page';

export const metadata = layoutCheckMetadata('fr');

export default function FrenchLayoutCheckPage() {
  return <LayoutCheckPage language="fr" />;
}
