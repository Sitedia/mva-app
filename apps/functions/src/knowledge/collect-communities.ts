/**
 * The communities of the anchors: the reports that hold them, the ones that hold the most anchors first, then the
 * best rated, at most 4 (RET-05).
 */
import type { CommunitySummary } from '@mva/shared';
import { readCommunitiesHolding } from '../firestore/communities.js';

const MAX_COMMUNITIES = 4;

export async function collectCommunities(anchorCodes: string[]): Promise<CommunitySummary[]> {
  const reports = await readCommunitiesHolding(anchorCodes);
  const anchors = new Set(anchorCodes);
  return reports
    .map(report => ({ report, held: report.nodeCodes.filter(code => anchors.has(code)).length }))
    .toSorted(
      (first, second) => second.held - first.held || second.report.rating - first.report.rating,
    )
    .slice(0, MAX_COMMUNITIES)
    .map(({ report }) => ({
      id: report.id,
      name: report.title,
      summary: report.summary,
      rating: report.rating,
      findings: report.findings.map(finding => ({ summary: finding.summary })),
    }));
}
