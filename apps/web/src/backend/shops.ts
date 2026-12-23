/**
 * The table of the shops of the links to buy (AFF-02), read from `list-showrooms` and cached 60 seconds like the
 * articles (PAGE-02). The showrooms of that answer are read by `showrooms.ts`.
 */
import 'server-only';
import { listShowroomsAnswer, type Shop } from '@mva/shared';
import { FALLBACK_SHOPS } from '@/articles/shops';
import { readArticles } from './call-site';

/** AFF-02: the published table of the shops, or the fallback table before the first publication. */
export async function readShops(): Promise<Shop[]> {
  const answer = await readArticles('/queries/list-showrooms', {}, listShowroomsAnswer);
  const shops = answer?.shops ?? [];
  return shops.length > 0 ? shops : FALLBACK_SHOPS;
}
