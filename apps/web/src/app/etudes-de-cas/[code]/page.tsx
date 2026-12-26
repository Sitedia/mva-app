/** `/etudes-de-cas/<code>`: the former page of a case study leads to the sheet of its car (CAR-02, DEC-412). */
import { permanentRedirect } from 'next/navigation';
import { readSheetOfFormerStudy } from '@/backend/former-lessons';

type Properties = { params: Promise<{ code: string }> };

export default async function FormerStudyPage({ params }: Properties) {
  const { code } = await params;
  permanentRedirect(await readSheetOfFormerStudy(code));
}
