/**
 * The list of the road trips (`/road-trips`, RTRIP-01), « Photos des sorties »: the road trips as cards, the most recent
 * first, all on one page. DEC-264: no map of the zones nor chips of the zones any more, and no pagination; a former
 * address with `?zone=` shows the whole list. Without any road trip, the page says so and leads to the nomadic life.
 * DEC-303: the same page in a full language, `/<language>/road-trips`.
 */
import Link from '@mui/material/Link';
import type { Metadata } from 'next';
import type { ContentLanguage } from '@mva/shared';
import { listRoadtrips } from '@/backend/travels';
import { roadtripCard } from '@/components/cards/card-items';
import { ListPage } from '@/components/layout/list-page';
import { messagesOf } from '@/messages/all';
import { travelMessagesOf } from '@/messages/travels';
import { sectionPath, stagePath } from '@/navigation/paths';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';

export function roadtripsMetadata(language: ContentLanguage): Metadata {
  const texts = travelMessagesOf(language).roadtrips;
  const { site } = messagesOf(language);
  const path = sectionPath(language, 'roadtrips');
  return {
    title: pageTitle(texts.metaTitle, site),
    description: texts.description,
    alternates: alternatesOf(
      path,
      contentPaths(other => sectionPath(other, 'roadtrips')),
    ),
    openGraph: openGraphOf(
      path,
      { title: texts.metaTitle, description: texts.description },
      undefined,
      site,
    ),
    twitter: twitterOf({ title: texts.metaTitle, description: texts.description }, site),
  };
}

export async function RoadtripsPage({ language }: { language: ContentLanguage }) {
  const texts = travelMessagesOf(language).roadtrips;
  const { items } = await listRoadtrips(language);
  return (
    <ListPage
      title={texts.title}
      intro={<p>{texts.intro}</p>}
      items={items.map(roadtrip => roadtripCard(roadtrip, language))}
      empty={
        <>
          {texts.empty} <Link href={stagePath('vivre-la-route', language)}>{texts.emptyLink}</Link>
        </>
      }
    />
  );
}
