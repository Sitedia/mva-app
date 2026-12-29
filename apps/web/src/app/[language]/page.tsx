/**
 * The home page of a language, `/<language>` (TRANS-08, HOME-01, DEC-436); see `home-page.tsx`. With `?etape=`
 * (DEC-326), a stage of the path, as in French. DEC-307: any other `/<word>` that is the code of a published guide leads
 * to its sheet, `/guides-pratiques/<code>`, with a 308.
 */
import { isForeignLanguage } from '@mva/shared';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { choiceOf } from '@/articles/list-query';
import { getArticle } from '@/backend/articles';
import { StagePage, stagePageMetadata } from '@/components/articles/sheets-page';
import { HomePage, homeMetadata } from '@/components/home/home-page';
import { articlePath } from '@/navigation/paths';

type Properties = {
  params: Promise<{ language: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Properties): Promise<Metadata> {
  const { language } = await params;
  if (!isForeignLanguage(language)) return { robots: { index: false } };
  const parameters = await searchParams;
  const stage = choiceOf(parameters['etape']);
  return stage ? stagePageMetadata(language, stage) : homeMetadata(language);
}

export default async function TranslatedHomePage({ params, searchParams }: Properties) {
  const { language } = await params;
  if (!isForeignLanguage(language)) return guideOrNotFound(language);
  const parameters = await searchParams;
  const stage = choiceOf(parameters['etape']);
  return stage ? <StagePage language={language} code={stage} /> : <HomePage language={language} />;
}

/**
 * DEC-307: the short address of a guide, `/<code>`, the form that the corpus writes for its internal links, leads to its
 * sheet; any other word stays a page that doesn't exist.
 */
async function guideOrNotFound(word: string): Promise<never> {
  const article = /^[a-z0-9-]+$/.test(word) ? await getArticle(word) : null;
  if (article?.type === 'guide') permanentRedirect(articlePath(word));
  notFound();
}
