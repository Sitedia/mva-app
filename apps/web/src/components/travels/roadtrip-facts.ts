/**
 * The line of the facts of a road trip (RTRIP-01, RTRIP-02): its period and its nights, never a date. DEC-264: without
 * its vehicle, so that the line stays short.
 */
import type { ContentLanguage, RoadtripItem } from '@mva/shared';
import { travelMessagesOf } from '@/messages/travels';

/** DEC-334: the facts one by one, for a line that spaces them (`FactsLine`). */
export function roadtripFactList(
  roadtrip: Pick<RoadtripItem, 'period' | 'nights'>,
  language: ContentLanguage = 'fr',
): string[] {
  const facts: string[] = [roadtrip.period];
  if (roadtrip.nights !== null)
    facts.push(travelMessagesOf(language).roadtrips.nights(roadtrip.nights));
  return facts;
}
