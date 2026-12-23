/**
 * The public MCP server of the site (MCPP-01 to MCPP-08, DEC-295), called with the client of the official SDK and a
 * token signed by a key of the test, in place of the tenant of Auth0.
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWTVerifyGetKey } from 'jose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ComplianceRule } from '@mva/shared';
import { readEvents } from '../src/firestore/events.js';
import * as ingestComplianceRules from '../src/operations/ingest-compliance-rules.js';
import { handlePublicMcpRequest } from '../src/public-mcp/handle-public-mcp-request.js';
import type { SearchAnswer } from '../src/public-mcp/search-car-camping.js';
import { loadKnowledge } from './fixtures.js';
import { serve } from './http-server.js';

const ISSUER = 'https://example.auth0.com/';
const AUDIENCE = 'https://example.org/mcp';
const QUESTION = 'Comment dormir sous la pluie ?';
const RULE: ComplianceRule = {
  code: 'vitres-entrouvertes',
  category: 'securite',
  rule: 'Ne jamais proposer de dormir vitres fermées.',
  why: "La buée et l'air vicié s'accumulent.",
  instead: 'Des vitres entrouvertes avec des déflecteurs.',
  warning: 'Même sous la pluie, les vitres restent entrouvertes, grâce à des déflecteurs.',
  refs: ['dormir-sous-la-pluie'],
  topics: [],
};

let server: Awaited<ReturnType<typeof serve>>;
let privateKey: Awaited<ReturnType<typeof generateKeyPair>>['privateKey'];
let keys: JWTVerifyGetKey;

beforeAll(async () => {
  const pair = await generateKeyPair('RS256');
  privateKey = pair.privateKey;
  keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), alg: 'RS256' }] });
  server = await serve((request, response) => handlePublicMcpRequest(request, response, keys));
});
afterAll(() => server.close());

async function token(claims: { aud?: string; scope?: string; sub?: string } = {}): Promise<string> {
  return new SignJWT({ scope: claims.scope ?? 'openid knowledge:read' })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(ISSUER)
    .setAudience(claims.aud ?? AUDIENCE)
    .setSubject(claims.sub ?? 'google-oauth2|1234')
    .setExpirationTime('5m')
    .sign(privateKey);
}

async function connect(bearer: string): Promise<Client> {
  const client = new Client({ name: 'test', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(new URL(`${server.url}/mcp`), {
    requestInit: { headers: { 'X-Mcp-Authorization': `Bearer ${bearer}` } },
  });
  await client.connect(transport);
  return client;
}

async function search(client: Client, question = QUESTION) {
  return client.callTool({ name: 'search-car-camping', arguments: { question } });
}

describe('public mcp', () => {
  it('MCPP-03: serves the metadata of the protected resource', async () => {
    const answer = await fetch(`${server.url}/mcp/resource`);
    expect(await answer.json()).toMatchObject({
      resource: AUDIENCE,
      authorization_servers: [ISSUER],
      scopes_supported: ['knowledge:read'],
    });
  });

  it('MCPP-02: refuses a call without a valid token, naming the metadata', async () => {
    for (const bearer of ['', await token({ aud: 'https://other.example/mcp' })]) {
      const answer = await fetch(`${server.url}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Mcp-Authorization': `Bearer ${bearer}` },
        body: '{}',
      });
      expect(answer.status).toBe(401);
      expect(answer.headers.get('WWW-Authenticate')).toContain(
        'resource_metadata="https://example.org/.well-known/oauth-protected-resource/mcp"',
      );
    }
  });

  it('MCPP-02: accepts a token of the right audience without the right knowledge:read', async () => {
    const client = await connect(await token({ scope: 'openid offline_access' }));
    const { tools } = await client.listTools();
    expect(tools).toHaveLength(1);
    await client.close();
  });

  it('MCPP-04: lists one read-only tool', async () => {
    const client = await connect(await token());
    const { tools } = await client.listTools();
    expect(tools.map(tool => tool.name)).toEqual(['search-car-camping']);
    expect(tools[0]?.annotations).toMatchObject({
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    });
    await client.close();
  });

  it('MCPP-05, MCPP-06, MCPP-08: answers the material, the warnings, the notice, and writes the event', async () => {
    await loadKnowledge();
    await ingestComplianceRules.execute(
      { fingerprint: 'a1b2c3d4e5f6', rules: [RULE] },
      { actor: 'ADMINISTRATOR' },
    );
    const client = await connect(await token());
    const result = await search(client);
    const answer = result.structuredContent as SearchAnswer;
    expect(answer.answerMaterial.length).toBeGreaterThan(0);
    expect(answer.answerMaterial[0]?.url).toMatch(
      /^https:\/\/ma-voiture-amenagee\.fr\/guides-pratiques\/.+\?cf=gpt$/,
    );
    expect(answer.safety.map(item => item.warning)).toEqual([RULE.warning]);
    expect(answer.notice).toContain('font foi');
    expect(JSON.stringify(answer)).not.toContain('amazon');
    const { items } = await readEvents({ types: ['KnowledgeRetrievedEvent'], limit: 10 });
    expect(items[0]).toMatchObject({
      origin: 'MCP',
      payload: { queryText: QUESTION, reader: 'mcp-google-oauth2|1234' },
    });
    await client.close();
  });

  it('MCPP-05, RET-15: a question off the subject answers no material', async () => {
    await loadKnowledge();
    const client = await connect(await token());
    const result = await search(client, 'recette blanquette veau');
    const answer = result.structuredContent as SearchAnswer;
    expect([answer.answerMaterial, answer.pages, answer.products]).toEqual([[], [], []]);
    expect((result.content as { text: string }[])[0]?.text).toContain(
      "n'a rien sur cette question",
    );
    await client.close();
  });

  it('MCPP-08, CHAT-10: a question with personal data is refused, and never kept', async () => {
    const client = await connect(await token());
    const result = await search(client, 'dormir au 12 rue des Lilas');
    expect(result.isError).toBe(true);
    const { items } = await readEvents({ types: ['KnowledgeRetrievedEvent'], limit: 10 });
    expect(items).toEqual([]);
    await client.close();
  });

  it('MCPP-07: refuses a call beyond the quota of the account', async () => {
    const client = await connect(await token({ sub: 'google-oauth2|5678' }));
    await search(client);
    await search(client);
    const refused = await search(client);
    expect(refused.isError).toBe(true);
    expect(JSON.stringify(refused.content)).toContain('resetAt');
    await client.close();
  });
});
