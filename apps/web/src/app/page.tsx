/**
 * The home page in French (HOME-01, DEC-436); see `home-page.tsx`. With `?etape=` (DEC-244), a stage of the path, a page
 * of its own, indexed with its own title and canonical URL, which kept its address when the list of the sheets moved to
 * `/fiches-pratiques`.
 */
import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { choiceOf } from '@/articles/list-query';
import { StagePage, stagePageMetadata } from '@/components/articles/sheets-page';
import { HomePage, homeMetadata } from '@/components/home/home-page';
import { categoryPath } from '@/navigation/paths';

type Properties = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Properties): Promise<Metadata> {
  const parameters = await searchParams;
  const stage = choiceOf(parameters['etape']);
  return stage ? stagePageMetadata('fr', stage) : homeMetadata('fr');
}

export default async function FrenchHomePage({ searchParams }: Properties) {
  const parameters = await searchParams;
  // DEC-244: a former filter on a category leads to the nearest stage of the path.
  const former = choiceOf(parameters['categorie']);
  if (former) permanentRedirect(categoryPath(former));
  const stage = choiceOf(parameters['etape']);
  return stage ? <StagePage language="fr" code={stage} /> : <HomePage language="fr" />;
}
