/**
 * « Ma liste » (GLIST-01, DEC-330): one document, `gearList/current`, at the root since it holds its eight languages,
 * written by the French publish-showrooms and read by get-gear-list.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { GearList } from '@mva/shared';

function current() {
  return getFirestore().collection('gearList').doc('current');
}

export async function writeGearList(list: GearList, now: Date): Promise<void> {
  await current().set({ ...list, publishedAt: now });
}

/** The list published last, or null before the first publication. */
export async function readGearList(): Promise<GearList | null> {
  const snapshot = await current().get();
  const data = snapshot.data();
  return data ? ({ shelves: data['shelves'], wishList: data['wishList'] } as GearList) : null;
}
