/**
 * The routes of the function site: the headers of the caller and the size of a body (SITE-11, SEC-16).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { handleSiteRequest } from '../src/site.js';
import { post } from './fixtures.js';
import { serve } from './http-server.js';

let server: Awaited<ReturnType<typeof serve>>;

beforeAll(async () => {
  server = await serve(handleSiteRequest);
});
afterAll(() => server.close());

describe('site', () => {
  it('SITE-11: reads the address of the visitor from its header', async () => {
    const answer = await post(
      `${server.url}/queries/get-reader-quota`,
      {},
      { 'X-Visitor-Address': '203.0.113.7' },
    );
    expect(answer).toMatchObject({ status: 200, body: { signedIn: false, search: { used: 0 } } });
  });

  it('READ-06: a question without a session and without an address is refused', async () => {
    const answer = await post(`${server.url}/queries/search-documents`, { query: 'pluie' });
    expect(answer).toMatchObject({ status: 400, body: { code: 'VALIDATION_FAILED' } });
  });

  it('SEC-16: refuses a body larger than 64 KB', async () => {
    const answer = await post(`${server.url}/commands/ask-question`, {
      question: 'x'.repeat(70 * 1024),
    });
    expect(answer).toMatchObject({ status: 413, body: { code: 'PAYLOAD_TOO_LARGE' } });
  });

  it('CHAT-01: refuses a question too long', async () => {
    const answer = await post(`${server.url}/commands/ask-question`, {
      question: 'x'.repeat(2001),
    });
    expect(answer).toMatchObject({ status: 400, body: { code: 'VALIDATION_FAILED' } });
  });

  it('answers a 404 problem for an unknown path', async () => {
    const answer = await post(`${server.url}/queries/unknown`, {});
    expect(answer).toMatchObject({ status: 404, body: { code: 'PATH_NOT_FOUND' } });
  });
});
