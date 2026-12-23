/**
 * The collection `publications`: the states that the corpus replaces as a whole, one document each (DATA-13: a few
 * showrooms, a few hundred short messages, and a few zones stay far below the limit of a document).
 * - `showrooms`: the showrooms, the shops, and the lists of products (SEL-01);
 * - `travels`: the zones of the map of the road trips (TRAV-01);
 * - `navigation`: what the header of every page shows, each publication writing its part (NAV-06).
 */
import type {
  ContentLanguage,
  GetNavigationAnswer,
  MapZone,
  PublishShowroomsInput,
} from '@mva/shared';
import { languageRoot } from './language-root.js';

function publications(language: ContentLanguage) {
  return languageRoot(language).collection('publications');
}

export async function replaceShowrooms(
  language: ContentLanguage,
  input: PublishShowroomsInput,
  now: Date,
): Promise<void> {
  // ANN-01, GLIST-01: the announcements and « Ma liste » live in their own collections.
  const { announcements: _announcements, gearList: _gearList, ...showrooms } = input;
  await publications(language)
    .doc('showrooms')
    .set({ ...showrooms, publishedAt: now });
}

/** The state published last; an empty state before the first publication. */
export async function readShowrooms(
  language: ContentLanguage,
): Promise<Omit<PublishShowroomsInput, 'language' | 'announcements' | 'gearList'>> {
  const snapshot = await publications(language).doc('showrooms').get();
  const data = snapshot.data();
  return {
    shops: (data?.['shops'] ?? []) as PublishShowroomsInput['shops'],
    showrooms: (data?.['showrooms'] ?? []) as PublishShowroomsInput['showrooms'],
    // SEL-01: a state published before the lists has none.
    selections: (data?.['selections'] ?? []) as PublishShowroomsInput['selections'],
  };
}

export async function replaceZones(
  language: ContentLanguage,
  zones: MapZone[],
  now: Date,
): Promise<void> {
  await publications(language).doc('travels').set({ zones, publishedAt: now });
}

export async function readZones(language: ContentLanguage): Promise<MapZone[]> {
  const snapshot = await publications(language).doc('travels').get();
  return (snapshot.get('zones') ?? []) as MapZone[];
}

/** NAV-06: each publication replaces its part only, and leaves the parts of the others. */
export async function writeNavigation(part: Partial<GetNavigationAnswer>): Promise<void> {
  await publications('fr').doc('navigation').set(part, { merge: true });
}

/** The navigation published last; a part not yet published is empty. */
export async function readNavigation(): Promise<GetNavigationAnswer> {
  const snapshot = await publications('fr').doc('navigation').get();
  const data = snapshot.data();
  return {
    roadtrips: data?.['roadtrips'] === true,
    testimonies: data?.['testimonies'] === true,
    showrooms: (data?.['showrooms'] ?? []) as GetNavigationAnswer['showrooms'],
    knowledge: (data?.['knowledge'] ?? null) as GetNavigationAnswer['knowledge'],
  };
}
