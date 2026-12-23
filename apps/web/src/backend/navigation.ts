/**
 * What the navigation reads from the backend (NAV-05, NAV-06): the showrooms of « Showrooms », and the size of the
 * knowledge (DEC-237), in one read of `get-navigation`, cached 60 seconds like the articles (PAGE-02). DEC-303: the
 * showrooms in the language of the page.
 */
import 'server-only';
import { getNavigationAnswer, type ContentLanguage } from '@mva/shared';
import { type NavigationLink } from '@/navigation/groups';
import { showroomPath } from '@/navigation/paths';
import { readArticles } from './call-site';
import { listShowrooms } from './showrooms';

export type Navigation = {
  showrooms: NavigationLink[];
  /** DEC-237: the concepts, the testimonies, and the relations of the knowledge, for the notice under the answers. */
  knowledge: { concepts: number; testimonies: number; relations: number } | null;
};

/**
 * DEC-186, DEC-206: the links of « Showrooms », one per showroom, named by the corpus. The header is on every page, the
 * error page too: a failing backend leaves « Showrooms » a link to the page of the showrooms.
 */
export async function readNavigation(language: ContentLanguage = 'fr'): Promise<Navigation> {
  try {
    const navigation = await readArticles('/queries/get-navigation', {}, getNavigationAnswer);
    // DEC-303: in a full language, the showrooms are named in that language.
    const showrooms =
      language === 'fr' ? (navigation?.showrooms ?? []) : await listShowrooms(language);
    return {
      showrooms: showrooms.map(showroom => ({
        label: showroom.name,
        path: showroomPath(showroom.code, language),
      })),
      knowledge: navigation?.knowledge ?? null,
    };
  } catch (error) {
    console.error('The navigation could not be read.', error);
    return {
      showrooms: [],
      knowledge: null,
    };
  }
}
