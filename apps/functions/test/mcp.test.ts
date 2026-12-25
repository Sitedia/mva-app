/**
 * The MCP server of the function admin, called with the client of the official SDK (MCP specification).
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { handleAdminRequest } from '../src/admin.js';
import { withoutRepeats, type retrieveForTool } from '../src/mcp/retrieve-for-tool.js';
import * as ingestGraph from '../src/operations/ingest-graph.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import {
  ADMINISTRATOR_KEY,
  KEY_DIGESTS,
  READING_KEY,
  communities,
  nodes,
  publication,
} from './fixtures.js';
import { serve } from './http-server.js';

let server: Awaited<ReturnType<typeof serve>>;

beforeAll(async () => {
  server = await serve((request, response) => handleAdminRequest(request, response, KEY_DIGESTS));
});
afterAll(() => server.close());

async function connect(key = ADMINISTRATOR_KEY): Promise<Client> {
  const client = new Client({ name: 'test', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(new URL(`${server.url}/mcp/admin`), {
    requestInit: { headers: { Authorization: `Bearer ${key}` } },
  });
  await client.connect(transport);
  return client;
}

function parse(result: Awaited<ReturnType<Client['callTool']>>): unknown {
  const [content] = result.content as { type: string; text: string }[];
  return JSON.parse(content?.text ?? 'null');
}

describe('mcp', () => {
  it('SEC-42: with the reading key, the reading tools only', async () => {
    const client = await connect(READING_KEY);
    const { tools } = await client.listTools();
    expect(tools.map(tool => tool.name)).toEqual(['retrieve', 'list-communities', 'list-events']);
    const refused = await client.callTool({
      name: 'delete-knowledge',
      arguments: { codes: ['a'] },
    });
    expect(refused.isError).toBe(true);
    await client.close();
  });

  it('MCPA-01, MCPA-05: lists the tools', async () => {
    const client = await connect();
    const { tools } = await client.listTools();
    expect(
      tools.map(tool => tool.name).toSorted((first, second) => first.localeCompare(second)),
    ).toEqual([
      'ask-chat',
      'delete-knowledge',
      'ingest-communities',
      'ingest-compliance-rules',
      'ingest-facets',
      'ingest-graph',
      'list-communities',
      'list-events',
      'publish-articles',
      'publish-documents',
      'publish-showrooms',
      'publish-testimonies',
      'publish-translations',
      'publish-travels',
      'record-amazon-earnings',
      'retrieve',
    ]);
    await client.close();
  });

  it('MCPA-13: the write tools run the commands as the administrator', async () => {
    const client = await connect();
    const [node] = nodes();
    const ingested = await client.callTool({ name: 'ingest-graph', arguments: node });
    expect(ingested.isError).toBeFalsy();
    const published = await client.callTool({ name: 'publish-articles', arguments: publication() });
    expect(parse(published)).toHaveProperty('added');
    const reports = await client.callTool({ name: 'ingest-communities', arguments: communities() });
    expect(parse(reports)).toHaveProperty('ingestedCount');
    const deleted = await client.callTool({
      name: 'delete-knowledge',
      arguments: { codes: [node?.code, 'absent-code'] },
    });
    expect(parse(deleted)).toEqual({ deleted: [node?.code] });
    const events = parse(await client.callTool({ name: 'list-events', arguments: {} })) as {
      items: { type: string; actor: string }[];
    };
    expect(events.items.map(event => event.actor)).not.toContain('SITE');
    expect(events.items.map(event => event.type)).toContain('KnowledgeDeletedEvent');
    await client.close();
  });

  it('MCPA-06, MCPA-13: a write tool answers an invalid command as an error result', async () => {
    const client = await connect();
    const result = await client.callTool({ name: 'delete-knowledge', arguments: { codes: [] } });
    expect(result.isError).toBe(true);
    await client.close();
  });

  it('MCPA-01, MCPA-20: retrieve answers the knowledge with its relevance, scores, sources, and pages', async () => {
    const administrator = { actor: 'ADMINISTRATOR' as const };
    const sources = ['https://example.org/pluie'];
    for (const node of nodes())
      await ingestGraph.execute(
        ingestGraph.inputSchema.parse({ ...node, sources, properties: {} }),
        administrator,
      );
    await publishArticles.execute(publishArticles.inputSchema.parse(publication()), administrator);
    const client = await connect();
    const result = await client.callTool({
      name: 'retrieve',
      arguments: { queryText: 'dormir sous la pluie', topK: 3 },
    });
    const knowledge = result.structuredContent as unknown as Awaited<
      ReturnType<typeof retrieveForTool>
    >;
    expect(parse(result)).toEqual(knowledge);
    expect(knowledge.relevance.level).toBe('strong');
    expect(knowledge.anchorNodes[0]).toMatchObject({ code: 'dormir-sous-la-pluie', sources });
    expect(knowledge.anchorNodes[0]?.score).toBeGreaterThan(0);
    expect(knowledge.anchorNodes[0]).not.toHaveProperty('properties');
    expect(knowledge.rerankedChapters[0]?.page).toMatch(
      /^https:\/\/ma-voiture-amenagee\.fr\/guides-pratiques\/[a-z0-9-]+$/,
    );
    const off = await client.callTool({
      name: 'retrieve',
      arguments: { queryText: 'recette blanquette veau' },
    });
    expect(parse(off)).toMatchObject({
      relevance: { level: 'none' },
      anchorNodes: [],
      communitySummaries: [],
      rerankedChapters: [],
    });
    await client.close();
  });

  it('MCPA-20: a long passage told under several anchors is given once', () => {
    const story = `Au lac, en hiver, ${'la buée gelait sur les vitres et '.repeat(3)}je dormais bien`;
    const given = new Set<string>();
    const first = `Points clés : la buée.\nRetours d'expérience : ${story} ; un autre vécu.`;
    expect(withoutRepeats(first, given)).toBe(first);
    expect(withoutRepeats(`Points clés : la buée.\nRetours d'expérience : ${story}.`, given)).toBe(
      'Points clés : la buée.',
    );
  });

  it('MCPA-05, MCPA-06: invalid arguments give an error result', async () => {
    const client = await connect();
    const result = await client.callTool({ name: 'list-events', arguments: { limit: 1000 } });
    expect(result.isError).toBe(true);
    await client.close();
  });

  it('MCPA-11: list-events reads the journal, and the tools append no event', async () => {
    const client = await connect();
    await client.callTool({ name: 'list-communities', arguments: {} });
    const result = await client.callTool({ name: 'list-events', arguments: {} });
    expect(parse(result)).toEqual({ items: [], next: null });
    await client.close();
  });

  it('MCPA-02: refuses a wrong key', async () => {
    await expect(connect('wrong-key')).rejects.toThrow();
  });

  it('MCPA-03, MCPA-04: refuses an Origin header and a GET', async () => {
    const headers = {
      Authorization: `Bearer ${ADMINISTRATOR_KEY}`,
      'Content-Type': 'application/json',
    };
    const withOrigin = await fetch(`${server.url}/mcp/admin`, {
      method: 'POST',
      headers: { ...headers, Origin: 'https://example.com' },
      body: '{}',
    });
    const get = await fetch(`${server.url}/mcp/admin`, { headers });
    expect([withOrigin.status, get.status]).toEqual([403, 405]);
  });
});
