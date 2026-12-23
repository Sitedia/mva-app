'use server';
/**
 * GLIST-09: the content of the checklist for its window, with the state of the reader. The window loads the component
 * of the list itself: an action may only render the client components that the page already holds (DEC-280).
 */
import type { GearListContent } from '@/components/gear-list/gear-list-editor';
import { requestLanguage } from '@/messages/request';
import { readGearListContent } from './gear-list-content';

export async function openGearList(): Promise<GearListContent | null> {
  return readGearListContent(await requestLanguage());
}
