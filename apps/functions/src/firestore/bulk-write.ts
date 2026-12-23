/**
 * Many writes of Firestore at once, which fail together: the bulk writer closes without an error even when some of its
 * writes failed, so their promises are the only place that tells it.
 */
import { getFirestore, type BulkWriter } from 'firebase-admin/firestore';

/**
 * Sends the writes that `queue` asks the writer for, waits for all of them, and throws when one failed. They aren't
 * atomic: the caller sends the same state again to repair it.
 */
export async function bulkWrite(queue: (writer: BulkWriter) => Promise<unknown>[]): Promise<void> {
  const writer = getFirestore().bulkWriter();
  const settling = Promise.allSettled(queue(writer));
  await writer.close();
  const outcomes = await settling;
  const failures = outcomes.filter(outcome => outcome.status === 'rejected');
  if (failures.length > 0) {
    throw new Error(`Failed writes of Firestore: ${failures.length}`, {
      cause: failures[0]?.reason,
    });
  }
}
