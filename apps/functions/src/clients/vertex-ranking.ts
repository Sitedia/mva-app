/**
 * The Ranking API of Vertex AI: scores records against a query (LLM-05).
 */
import { v1 } from '@google-cloud/discoveryengine';
import { settings } from '../settings.js';

export type RankRecord = {
  id: string;
  title: string;
  content: string;
};

// The Ranking API accepts at most 200 records per call.
const MAX_RECORDS = 200;

let client: v1.RankServiceClient | undefined;

/** The score of each record, by its ID. */
export async function rankRecords(
  query: string,
  records: RankRecord[],
): Promise<Map<string, number>> {
  if (records.length === 0) return new Map();
  client ??= new v1.RankServiceClient({ apiEndpoint: rankingEndpoint(settings.rankingLocation) });
  const [response] = await client.rank(
    {
      rankingConfig: client.rankingConfigPath(
        settings.project,
        settings.rankingLocation,
        'default_ranking_config',
      ),
      model: settings.rankingModel,
      query,
      records: records.slice(0, MAX_RECORDS),
      ignoreRecordDetailsInResponse: true,
    },
    { timeout: 10_000 },
  );
  return new Map((response.records ?? []).map(record => [String(record.id), record.score ?? 0]));
}

function rankingEndpoint(location: string): string {
  return location === 'global'
    ? 'discoveryengine.googleapis.com'
    : `${location}-discoveryengine.googleapis.com`;
}
