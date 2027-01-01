/**
 * The size of the knowledge (DEC-237), read from the backend (NAV-06, `get-navigation`), cached 60 seconds like the
 * articles (PAGE-02).
 */
import 'server-only';
import { getNavigationAnswer } from '@mva/shared';
import { readArticles } from './call-site';

export type Navigation = {
  /** DEC-237: the concepts, the testimonies, and the relations of the knowledge, for the notice under the answers. */
  knowledge: { concepts: number; testimonies: number; relations: number } | null;
};

/** It is on every page, the error page too: a failing backend leaves the knowledge without its size. */
export async function readNavigation(): Promise<Navigation> {
  try {
    const navigation = await readArticles('/queries/get-navigation', {}, getNavigationAnswer);
    return { knowledge: navigation?.knowledge ?? null };
  } catch (error) {
    console.error('The navigation could not be read.', error);
    return { knowledge: null };
  }
}
