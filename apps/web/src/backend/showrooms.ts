/**
 * The read of « Mon matériel » (SHOW-05, SHOW-06, DEC-448): the first showroom that the corpus publishes, cached 60
 * seconds like the articles (PAGE-02).
 */
import 'server-only';
import {
  getShowroomAnswer,
  listShowroomsAnswer,
  type ContentLanguage,
  type GetShowroomAnswer,
} from '@mva/shared';
import { inLanguage, readArticles } from './call-site';

/** DEC-448: the gear of the author, or null before its publication in the language. */
export async function readGear(language: ContentLanguage): Promise<GetShowroomAnswer | null> {
  const list = await readArticles(
    '/queries/list-showrooms',
    inLanguage(language),
    listShowroomsAnswer,
  );
  const code = list?.items[0]?.code;
  return code
    ? readArticles('/queries/get-showroom', { code, ...inLanguage(language) }, getShowroomAnswer)
    : null;
}
