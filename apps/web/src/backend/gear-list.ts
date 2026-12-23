/**
 * « Ma liste » as the corpus published it (GLIST-01, DEC-330): `get-gear-list`, cached 60 seconds like the articles
 * (PAGE-02). Its kit is in the given language
 * (GLIST-07). Null before its first publication, or when the backend fails: a sheet only links to the list.
 */
import 'server-only';
import { getGearListAnswer, type ContentLanguage, type GetGearListAnswer } from '@mva/shared';
import { readArticles } from './call-site';

const NONE: GetGearListAnswer = { gearList: null, kit: null };

export async function readGearList(language: ContentLanguage = 'fr'): Promise<GetGearListAnswer> {
  try {
    const answer = await readArticles('/queries/get-gear-list', { language }, getGearListAnswer);
    return answer ?? NONE;
  } catch (error) {
    console.error('The gear list could not be read.', error);
    return NONE;
  }
}
