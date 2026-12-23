/**
 * The read of the testimonies of the topic of a guide: `get-testimony-topic` (TESTI-08), cached 60 seconds like the
 * articles (PAGE-02). The sheets of testimonies have no page any more (DEC-242).
 */
import 'server-only';
import {
  getTestimonyTopicAnswer,
  type ContentLanguage,
  type GetTestimonyTopicAnswer,
} from '@mva/shared';
import { inLanguage, readArticles } from './call-site';

/** TESTI-08: null for an unknown code. */
export async function getTestimonyTopic(
  code: string,
  language: ContentLanguage = 'fr',
): Promise<GetTestimonyTopicAnswer | null> {
  return readArticles(
    '/queries/get-testimony-topic',
    { code, ...inLanguage(language) },
    getTestimonyTopicAnswer,
  );
}
