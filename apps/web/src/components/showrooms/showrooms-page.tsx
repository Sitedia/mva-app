/**
 * The page of the showrooms (`/tests-materiel`, SECT-02), out of the menu (DEC-186): each showroom of « Showrooms » as
 * a card, in the order of the menu. DEC-242: the site has no product sheet any more; a showroom shows its kits.
 * DEC-303: the same page in a full language, `/<language>/gear`.
 */
import type { Metadata } from 'next';
import type { ContentLanguage } from '@mva/shared';
import { listShowrooms } from '@/backend/showrooms';
import { showroomCard } from '@/components/cards/card-items';
import { ListPage } from '@/components/layout/list-page';
import { messagesOf } from '@/messages/all';
import { sectionPath } from '@/navigation/paths';
import { alternatesOf, contentPaths } from '@/seo/alternates';
import { openGraphOf, twitterOf } from '@/seo/open-graph';
import { pageTitle } from '@/seo/page-title';

export function showroomsMetadata(language: ContentLanguage): Metadata {
  const messages = messagesOf(language);
  const path = sectionPath(language, 'gear');
  return {
    title: pageTitle(messages.gear.metaTitle, messages.site),
    description: messages.gear.metaDescription,
    alternates: alternatesOf(
      path,
      contentPaths(other => sectionPath(other, 'gear')),
    ),
    openGraph: openGraphOf(
      path,
      { title: messages.gear.metaTitle, description: messages.gear.metaDescription },
      undefined,
      messages.site,
    ),
    twitter: twitterOf(
      {
        title: messages.gear.metaTitle,
        description: messages.gear.metaDescription,
      },
      messages.site,
    ),
  };
}

export async function ShowroomsPage({ language }: { language: ContentLanguage }) {
  const messages = messagesOf(language);
  const showrooms = await listShowrooms(language);
  return (
    <ListPage
      title={messages.gear.title}
      intro={<p>{messages.gear.description}</p>}
      items={showrooms.map(showroom => showroomCard(showroom, language))}
      empty={messages.articles.empty}
    />
  );
}
