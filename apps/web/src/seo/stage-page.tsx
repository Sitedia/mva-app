/**
 * DEC-282, DEC-326: the metadata and the structured data of a stage of the path, the home page of a language filtered
 * on it: its own title, description, and canonical URL, so that it isn't a duplicate of the home page.
 */
import type { Language } from '@mva/shared';
import type { Metadata } from 'next';
import type { Stage } from '@/articles/stages';
import { staticPathOf } from '@/languages/language-paths';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { stagePath } from '@/navigation/paths';
import { readSettings } from '@/settings/settings';
import { alternatesOf, stagePaths } from './alternates';
import { breadcrumbList } from './breadcrumb-json-ld';
import { JsonLd } from './json-ld';
import { openGraphOf, twitterOf } from './open-graph';

export function stageMetadata(stage: Stage, language: Language): Metadata {
  const { articles, site } = messagesOf(language);
  const path = stagePath(stage.code, language);
  const title = articles.stageTitle(stage.name);
  const description = articles.stageDescription(stage.name);
  return {
    title: { absolute: title },
    description,
    alternates: alternatesOf(path, stagePaths(stage.code)),
    openGraph: openGraphOf(path, { title, description }, undefined, site),
    twitter: twitterOf({ title, description }, site),
  };
}

export function StageStructuredData({ stage, language }: { stage: Stage; language: Language }) {
  const { siteUrl } = readSettings();
  const { articles, navigation, site } = messagesOf(language);
  const path = stagePath(stage.code, language);
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: articles.stageTitle(stage.name),
            description: articles.stageDescription(stage.name),
            url: `${siteUrl}${path}`,
            inLanguage: site.locale,
          },
          breadcrumbList(
            [
              { name: site.name, path: homePathOf(language) },
              { name: navigation.home, path: staticPathOf(language, 'sheets') },
              { name: stage.name, path },
            ],
            siteUrl,
          ),
        ],
      }}
    />
  );
}
