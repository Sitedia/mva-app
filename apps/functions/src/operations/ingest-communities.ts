/**
 * The command ingest-communities: replaces the whole set of community reports (COM-01 to COM-03).
 */
import {
  ingestCommunitiesInput,
  ERROR_CODES,
  ProblemError,
  type CommunityReport,
  type IngestCommunitiesInput,
  type Violation,
} from '@mva/shared';
import { replaceCommunities } from '../firestore/communities.js';
import { appendEvent } from '../firestore/events.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = ingestCommunitiesInput;

export async function execute(
  input: IngestCommunitiesInput,
  caller: Caller,
): Promise<{ ingestedCount: number; deletedCount: number }> {
  const violations = checkReports(input.communities);
  if (violations.length > 0) throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
  const deletedCount = await replaceCommunities(input.communities);
  await appendEvent({
    type: 'CommunitiesIngestedEvent',
    actor: caller.actor,
    origin: null,
    payload: {
      ids: input.communities.map(report => report.id),
      ingestedCount: input.communities.length,
      deletedCount,
    },
  });
  return { ingestedCount: input.communities.length, deletedCount };
}

// COM-02: an ID unique in the request, and a parent of the level above, or none at level 0.
function checkReports(reports: CommunityReport[]): Violation[] {
  const levels = new Map(reports.map(report => [report.id, report.level]));
  return reports.flatMap((report, index) => {
    const path = `communities.${index}`;
    const problems: string[] = [];
    if (reports.findIndex(other => other.id === report.id) !== index)
      problems.push(`Report ${report.id} is sent twice.`);
    if (report.level === 0 && report.parentId !== null)
      problems.push('A report of level 0 has no parent.');
    if (report.level > 0 && levels.get(report.parentId ?? '') !== report.level - 1) {
      problems.push('The parent is not a report of the level above.');
    }
    return problems.map(message => ({ path, message }));
  });
}
