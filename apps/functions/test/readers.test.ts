/**
 * The sessions and the accounts of the readers, with the Authentication emulator (READ-01 to READ-07).
 */
import { getAuth } from 'firebase-admin/auth';
import { BulkWriter } from 'firebase-admin/firestore';
import { describe, expect, it, vi } from 'vitest';
import { ProblemError } from '@mva/shared';
import { readEvents } from '../src/firestore/events.js';
import * as createSession from '../src/operations/create-session.js';
import * as deleteSession from '../src/operations/delete-session.js';
import * as forgetReader from '../src/operations/forget-reader.js';
import * as getReaderQuota from '../src/operations/get-reader-quota.js';
import * as searchDocuments from '../src/operations/search-documents.js';
import { dayInFrance, nextMidnightInFrance } from '../src/readers/day-in-france.js';
import { rejectionOf, session, signIn } from './fixtures.js';

describe('readers', () => {
  it('READ-01, READ-03: a session lifts the quotas', async () => {
    const reader = await session(true);
    const quota = await getReaderQuota.execute({}, reader);
    expect(quota).toMatchObject({ signedIn: true, chat: { limit: 4 }, search: { limit: 4 } });
    expect(quota.account).toMatchObject({ emailVerified: true });
  });

  it('READ-08: an address of a blocked domain gets no session', async () => {
    const error = await rejectionOf(
      createSession.execute({ idToken: await signIn(true, 'yopmail.com') }),
    );
    expect((error as ProblemError).definition.code).toBe('READER_EMAIL_DOMAIN_BLOCKED');
  });

  it('ANA-06: a session says whether its verified address is an administrator', async () => {
    const administrator = await signIn(true, undefined, 'session@example.org');
    expect(await createSession.execute({ idToken: administrator })).toMatchObject({
      isAdministrator: true,
    });
    expect(await createSession.execute({ idToken: await signIn(true) })).toMatchObject({
      isAdministrator: false,
    });
  });

  it('READ-04: an address verified after the sign-in counts at once', async () => {
    const reader = await session(false);
    const before = await getReaderQuota.execute({}, reader);
    expect(before).toMatchObject({ signedIn: false, account: { emailVerified: false } });
    const { users } = await getAuth().listUsers();
    const user = users.find(candidate => candidate.email === before.account?.email);
    await getAuth().updateUser(user?.uid ?? '', { emailVerified: true });
    expect(await getReaderQuota.execute({}, reader)).toMatchObject({ signedIn: true });
  });

  it('READ-01: refuses a token that is not one', async () => {
    const error = await rejectionOf(createSession.execute({ idToken: 'not-a-token' }));
    expect((error as ProblemError).definition.code).toBe('READER_SESSION_INVALID');
  });

  it('READ-04: a session without a verified email gives the quotas of a visitor', async () => {
    const reader = await session(false);
    const quota = await getReaderQuota.execute({}, reader);
    expect(quota).toMatchObject({ signedIn: false, search: { limit: 2 } });
  });

  it('READ-02, READ-04: a revoked session counts as no session', async () => {
    const reader = await session(true);
    // Firebase compares the revocation and the sign-in in seconds: a revocation in the same second doesn't count.
    await new Promise(resolve => setTimeout(resolve, 1100));
    await deleteSession.execute({}, reader);
    const quota = await getReaderQuota.execute({}, { ...reader, visitorAddress: '203.0.113.9' });
    expect(quota.signedIn).toBe(false);
  });

  it('READ-07: forget-reader replaces the reader in their events and deletes the account', async () => {
    const reader = await session(true);
    await searchDocuments.execute({ query: 'pluie', language: 'fr' }, reader);
    const answer = await forgetReader.execute({}, reader);
    expect(answer).toEqual({ changedEventCount: 1 });
    const events = await readEvents({ limit: 10 });
    expect(events.items[0]?.payload['reader']).toBe('deleted');
    expect(events.items[1]).toMatchObject({
      type: 'ReaderForgottenEvent',
      payload: { changedEventCount: 1 },
    });
    const error = await rejectionOf(forgetReader.execute({}, reader));
    expect((error as ProblemError).definition.code).toBe('READER_SESSION_INVALID');
  });

  it('READ-07: forget-reader keeps the account when an event kept its reader, and works again', async () => {
    const reader = await session(true);
    await searchDocuments.execute({ query: 'pluie', language: 'fr' }, reader);
    const update = vi
      .spyOn(BulkWriter.prototype, 'update')
      .mockRejectedValueOnce(new Error('unavailable'));
    const error = await rejectionOf(forgetReader.execute({}, reader));
    expect((error as Error).message).toBe('Failed writes of Firestore: 1');
    update.mockRestore();
    expect(await getReaderQuota.execute({}, reader)).toMatchObject({ signedIn: true });
    expect(await forgetReader.execute({}, reader)).toEqual({ changedEventCount: 1 });
  });

  it('READ-03: the day in France and its next midnight', () => {
    const summerEvening = new Date('2026-07-14T22:30:00Z');
    expect(dayInFrance(summerEvening)).toBe('2026-07-15');
    expect(nextMidnightInFrance(summerEvening).toISOString()).toBe('2026-07-15T22:00:00.000Z');
    const winterEvening = new Date('2026-12-31T22:30:00Z');
    expect(dayInFrance(winterEvening)).toBe('2026-12-31');
    expect(nextMidnightInFrance(winterEvening).toISOString()).toBe('2026-12-31T23:00:00.000Z');
  });
});
