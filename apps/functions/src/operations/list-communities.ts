/**
 * The query of the MCP tool list-communities: the reports of one level, best rated first, whole, for the global
 * search that the agent of the author runs (MCP specification, section 3).
 */
import { listCommunitiesInput, type CommunityReport, type ListCommunitiesInput } from '@mva/shared';
import { readAllCommunities } from '../firestore/communities.js';

export const inputSchema = listCommunitiesInput;

export type ListCommunitiesAnswer = {
  level: number;
  availableLevels: number[];
  matchingCount: number;
  communities: CommunityReport[];
};

export async function execute(input: ListCommunitiesInput): Promise<ListCommunitiesAnswer> {
  const reports = await readAllCommunities();
  const matching = reports
    .filter(report => report.level === input.level && report.rating >= (input.minRating ?? 0))
    .toSorted((first, second) => second.rating - first.rating || first.id.localeCompare(second.id));
  return {
    level: input.level,
    availableLevels: [...new Set(reports.map(report => report.level))].toSorted(
      (first, second) => first - second,
    ),
    matchingCount: matching.length,
    communities: matching.slice(0, input.limit),
  };
}
