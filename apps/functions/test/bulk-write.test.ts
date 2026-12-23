/**
 * The bulk writes of Firestore, with its emulator: a failed write fails the whole operation.
 */
import { getFirestore } from 'firebase-admin/firestore';
import { describe, expect, it } from 'vitest';
import { bulkWrite } from '../src/firestore/bulk-write.js';
import { rejectionOf } from './fixtures.js';

describe('bulkWrite', () => {
  it('writes and deletes every document', async () => {
    const items = getFirestore().collection('items');
    await items.doc('old').set({ rank: 0 });
    await bulkWrite(writer => [
      writer.set(items.doc('new'), { rank: 1 }),
      writer.delete(items.doc('old')),
    ]);
    const snapshot = await items.get();
    expect(snapshot.docs.map(document => document.id)).toEqual(['new']);
  });

  it('throws when one write failed, after the others', async () => {
    const items = getFirestore().collection('items');
    const error = await rejectionOf(
      bulkWrite(writer => [
        writer.update(items.doc('absent'), { rank: 1 }),
        writer.set(items.doc('new'), { rank: 1 }),
      ]),
    );
    expect((error as Error).message).toBe('Failed writes of Firestore: 1');
    const written = await items.doc('new').get();
    expect(written.exists).toBe(true);
  });
});
