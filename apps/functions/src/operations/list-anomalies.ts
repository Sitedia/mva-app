/** The query list-anomalies: what the watch found, the most recent first (WATCH-07). */
import { listAnomaliesInput, type ListAnomaliesInput, type WatchAnomaly } from '@mva/shared';
import { readAnomalies } from '../firestore/watch.js';
import { addDays } from '../readers/day-in-france.js';

export const inputSchema = listAnomaliesInput;

export async function execute(input: ListAnomaliesInput): Promise<{ items: WatchAnomaly[] }> {
  const anomalies = await readAnomalies(addDays(new Date(), -input.days));
  return {
    items: anomalies
      .filter(anomaly => !input.severity || anomaly.severity === input.severity)
      .toReversed(),
  };
}
