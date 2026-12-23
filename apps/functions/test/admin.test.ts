/**
 * The routes of the function admin: the administrator key, the paths, and the problems (SEC-01, SEC-15, SEC-25).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { handleAdminRequest } from '../src/admin.js';
import { ADMINISTRATOR_KEY, KEY_DIGESTS, READING_KEY, post } from './fixtures.js';
import { serve } from './http-server.js';

let server: Awaited<ReturnType<typeof serve>>;

beforeAll(async () => {
  server = await serve((request, response) => handleAdminRequest(request, response, KEY_DIGESTS));
});
afterAll(() => server.close());

const authorized = { Authorization: `Bearer ${ADMINISTRATOR_KEY}` };

describe('admin', () => {
  it('SEC-01: refuses a call without a key or with a wrong key, without a body', async () => {
    const missing = await post(`${server.url}/queries/list-events`, {});
    const wrong = await post(
      `${server.url}/queries/list-events`,
      {},
      { Authorization: 'Bearer wrong' },
    );
    expect(missing).toEqual({ status: 401, body: undefined });
    expect(wrong).toEqual({ status: 401, body: undefined });
  });

  it('SEC-01: refuses a wrong key before it reads a malformed body', async () => {
    const answer = await post(`${server.url}/commands/ingest-graph`, '{not json', {
      Authorization: 'Bearer wrong',
    });
    expect(answer.status).toBe(401);
  });

  it('accepts the right key', async () => {
    const answer = await post(`${server.url}/queries/list-events`, {}, authorized);
    expect(answer).toEqual({ status: 200, body: { items: [], next: null } });
  });

  it('SEC-42: the reading key reads the events, and writes nothing', async () => {
    const reading = { Authorization: `Bearer ${READING_KEY}` };
    const events = await post(`${server.url}/queries/list-events`, {}, reading);
    expect(events.status).toBe(200);
    for (const path of ['delete-knowledge', 'ingest-graph', 'publish-articles']) {
      const refused = await post(`${server.url}/commands/${path}`, {}, reading);
      expect(refused.status).toBe(403);
    }
  });

  it('SEC-42: an empty digest opens nothing', async () => {
    const closed = await serve((request, response) =>
      handleAdminRequest(request, response, { administrator: '', reading: '' }),
    );
    const answer = await post(`${closed.url}/queries/list-events`, {}, authorized);
    expect(answer.status).toBe(401);
    await closed.close();
  });

  it('answers 404 for an unknown path', async () => {
    const answer = await post(`${server.url}/commands/unknown`, {}, authorized);
    expect(answer.status).toBe(404);
    expect(answer.body).toMatchObject({ code: 'PATH_NOT_FOUND', status: 404 });
  });

  it('SEC-15: refuses an unknown property with its violation', async () => {
    const answer = await post(`${server.url}/queries/list-events`, { unknown: 1 }, authorized);
    expect(answer.status).toBe(400);
    expect(answer.body).toMatchObject({ code: 'VALIDATION_FAILED', violations: [{ path: '' }] });
  });

  it('SEC-15: refuses a malformed code', async () => {
    const answer = await post(
      `${server.url}/commands/delete-knowledge`,
      { codes: ['Not/A-Code'] },
      authorized,
    );
    expect(answer.body).toMatchObject({
      code: 'VALIDATION_FAILED',
      violations: [{ path: 'codes.0' }],
    });
  });

  it('answers a body that is not JSON with MALFORMED_REQUEST', async () => {
    const answer = await post(`${server.url}/commands/ingest-graph`, '{not json', authorized);
    expect(answer.body).toMatchObject({ code: 'MALFORMED_REQUEST', status: 400 });
  });
});
