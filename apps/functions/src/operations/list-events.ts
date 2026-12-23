/**
 * The query list-events: a page of the journal, after a position (EVT-11). It appends no event (EVT-06).
 */
import { listEventsInput, type ListEventsAnswer, type ListEventsInput } from '@mva/shared';
import { readEvents } from '../firestore/events.js';

export const inputSchema = listEventsInput;

export async function execute(input: ListEventsInput): Promise<ListEventsAnswer> {
  return readEvents(input);
}
