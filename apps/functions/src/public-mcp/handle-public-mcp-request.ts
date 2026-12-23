/**
 * The public MCP server of the site (MCPP-01 to MCPP-04, DEC-295): the application « Ma Voiture Aménagée » of ChatGPT
 * and of the other assistants that speak MCP. Read-only, one tool, Streamable HTTP in stateless mode answering JSON.
 * The site forwards `/mcp` and the metadata of the protected resource here; the token of the reader travels in
 * `X-Mcp-Authorization`, the header `Authorization` holding the identity of the site (SITE-10).
 */
import { logger } from 'firebase-functions';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { Request, Response } from 'firebase-functions/v2/https';
import type { JWTVerifyGetKey } from 'jose';
import { ProblemError } from '@mva/shared';
import type { Reader } from '../readers/identify-reader.js';
import { settings } from '../settings.js';
import {
  inputSchema,
  searchCarCamping,
  summaryOf,
  type SearchInput,
} from './search-car-camping.js';
import { keysOfTenant, SCOPE, verifyToken } from './verify-token.js';

export const MCP_PATH = '/mcp';
export const RESOURCE_PATH = '/mcp/resource';

const DESCRIPTION =
  'Searches the knowledge base of Ma Voiture Aménagée about sleeping and travelling in a car (city car, estate, ' +
  'small van) in metropolitan France: fitting out the car, sleeping, cold, condensation, water, cooking, energy, ' +
  'parking at night, and the measures of car models. Answers the passages that answer, the pages to read, the safety ' +
  'warnings in play, and the gear of the author with the page of the site that shows it.';

/** MCPP-03: the metadata of the protected resource (RFC 9728), that the site serves under /.well-known. */
export function resourceMetadata(): Record<string, unknown> {
  return {
    resource: settings.mcpResource,
    authorization_servers: settings.mcpAuthorizationServer ? [settings.mcpAuthorizationServer] : [],
    scopes_supported: [SCOPE],
    bearer_methods_supported: ['header'],
    resource_name: 'Ma Voiture Aménagée',
    resource_documentation: new URL('/', settings.mcpResource).href,
    // MCPP-09: the terms and the privacy notice of the application, one page of the site.
    resource_policy_uri: new URL('/application-chatgpt', settings.mcpResource).href,
    resource_tos_uri: new URL('/application-chatgpt', settings.mcpResource).href,
  };
}

export async function handlePublicMcpRequest(
  request: Request,
  response: Response,
  keys: JWTVerifyGetKey | null = null,
): Promise<void> {
  if (request.path === RESOURCE_PATH) {
    response.json(resourceMetadata());
    return;
  }
  // MCPP-01: no session to delete and no stream to open.
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.status(405).end();
    return;
  }
  if (!settings.mcpAuthorizationServer) {
    response.status(503).json({ error: 'The public MCP server has no authorization server yet.' });
    return;
  }
  // MCPP-02: the token is checked before the body is read.
  const subject = await verifyToken(request.header('X-Mcp-Authorization'), keys ?? keysOfTenant());
  if (!subject) {
    const metadata = new URL(
      `/.well-known/oauth-protected-resource${new URL(settings.mcpResource).pathname}`,
      settings.mcpResource,
    );
    response.setHeader(
      'WWW-Authenticate',
      `Bearer resource_metadata="${metadata.href}", scope="${SCOPE}"`,
    );
    response.status(401).json({ error: 'invalid_token' });
    return;
  }
  // MCPP-08: the method of the call only, never its arguments.
  logger.info('Public MCP call', {
    method: (request.body as { method?: unknown } | undefined)?.method,
  });
  const server = new McpServer({ name: 'ma-voiture-amenagee', version: '1.0.0' });
  registerSearch(server, readerOf(subject));
  const transport = new StreamableHTTPServerTransport({ enableJsonResponse: true });
  response.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(request, response, request.body);
}

/** MCPP-07: the reader of a call is the account of the token; its quota counts on the subject of Auth0. */
function readerOf(subject: string): Reader {
  const id = `mcp-${subject.replaceAll('/', '-')}`;
  return { id, quotaId: id, signedIn: true, account: null };
}

function registerSearch(server: McpServer, reader: Reader): void {
  server.registerTool(
    'search-car-camping',
    {
      title: 'Ma Voiture Aménagée',
      description: DESCRIPTION,
      inputSchema,
      // MCPP-04: read-only, without destruction, on the base of the site only.
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
        idempotentHint: true,
      },
    },
    async (input: SearchInput): Promise<CallToolResult> => {
      try {
        const answer = await searchCarCamping(input, reader);
        return { content: [{ type: 'text', text: summaryOf(answer) }], structuredContent: answer };
      } catch (error) {
        if (!(error instanceof ProblemError)) throw error;
        const problem = {
          code: error.definition.code,
          detail: error.definition.message,
          ...error.parameters,
        };
        return { isError: true, content: [{ type: 'text', text: JSON.stringify(problem) }] };
      }
    },
  );
}
