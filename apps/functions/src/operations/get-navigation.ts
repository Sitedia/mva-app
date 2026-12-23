/**
 * The query get-navigation: what the header of every page shows, read from one document (NAV-06).
 */
import { emptyInput, type GetNavigationAnswer } from '@mva/shared';
import { readNavigation } from '../firestore/publications.js';

export const inputSchema = emptyInput;

export async function execute(): Promise<GetNavigationAnswer> {
  return readNavigation();
}
