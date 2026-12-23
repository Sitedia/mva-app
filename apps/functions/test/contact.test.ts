/**
 * The contact form command `send-contact`: validation, Firestore storage, silent honeypot drop, rate limiting, and
 * structured log free of personal data.
 */
import { getFirestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { DAILY_CONTACTS } from '../src/operations/send-contact.js';
import { dayInFrance } from '../src/readers/day-in-france.js';
import { handleSiteRequest } from '../src/site.js';
import { post } from './fixtures.js';
import { serve } from './http-server.js';

let server: Awaited<ReturnType<typeof serve>>;

beforeAll(async () => {
  server = await serve(handleSiteRequest);
});
afterAll(() => server.close());

function validContact(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Marie',
    email: 'marie@example.com',
    message: 'Bonjour, merci pour tes fiches sur le matelas en voiture.',
    language: 'fr',
    website: '',
    ...overrides,
  };
}

describe('send-contact', () => {
  it('stores a valid message in Firestore and logs an event without personal data', async () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {});
    try {
      const response = await post(
        `${server.url}/commands/send-contact`,
        validContact({ subject: 'trips' }),
      );
      expect(response.status).toBe(200);

      const snapshot = await getFirestore().collection('contact_messages').get();
      expect(snapshot.size).toBe(1);
      const document = snapshot.docs[0];
      expect(document?.data()).toMatchObject({
        name: 'Marie',
        email: 'marie@example.com',
        message: 'Bonjour, merci pour tes fiches sur le matelas en voiture.',
        language: 'fr',
        subject: 'trips',
        read: false,
      });
      // CONT-04: Firestore deletes the message twelve months later.
      const expireAt = document?.get('expireAt').toDate() as Date;
      expect(expireAt.getTime()).toBeGreaterThan(Date.now() + 360 * 24 * 60 * 60 * 1000);

      expect(infoSpy).toHaveBeenCalledWith('Contact message received', {
        event: 'contact_message_received',
        id: document?.id,
        subject: 'trips',
        language: 'fr',
      });
    } finally {
      infoSpy.mockRestore();
    }
  });

  it('silently drops a submission whose honeypot field is filled', async () => {
    const response = await post(
      `${server.url}/commands/send-contact`,
      validContact({ website: 'https://spam.example' }),
    );
    expect(response.status).toBe(200);
    const snapshot = await getFirestore().collection('contact_messages').get();
    expect(snapshot.size).toBe(0);
  });

  it('rejects an invalid email or a too-short message', async () => {
    const badEmail = await post(
      `${server.url}/commands/send-contact`,
      validContact({ email: 'not-an-email' }),
    );
    expect(badEmail.status).toBe(400);

    const shortMessage = await post(
      `${server.url}/commands/send-contact`,
      validContact({ message: 'Bonjour' }),
    );
    expect(shortMessage.status).toBe(400);
  });

  it('rate-limits one IP address past its daily count, and everyone past the ceiling', async () => {
    const headers = { 'X-Visitor-Address': '203.0.113.42' };
    for (let index = 0; index < DAILY_CONTACTS.visitor; index++) {
      const allowed = await post(`${server.url}/commands/send-contact`, validContact(), headers);
      expect(allowed.status).toBe(200);
    }
    const refused = await post(`${server.url}/commands/send-contact`, validContact(), headers);
    expect(refused.status).toBe(429);
    expect(refused.body).toMatchObject({ code: 'CONTACT_RATE_LIMITED' });

    const ceiling = getFirestore()
      .collection('quotas')
      .doc(`${dayInFrance(new Date())}-CONTACT-ceiling`);
    await ceiling.set({ count: DAILY_CONTACTS.everyone });
    const another = { 'X-Visitor-Address': '203.0.113.43' };
    const closed = await post(`${server.url}/commands/send-contact`, validContact(), another);
    expect(closed.status).toBe(429);
  });
});
