/**
 * The MCP server of the functions admin and watch: Streamable HTTP in stateless mode, answering JSON, one server per request
 * (MCPA-01 to MCPA-04): without a session ID generator, the transport keeps no session. The key is checked by the route before this function runs.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { Request, Response } from 'firebase-functions/v2/https';
import { ERROR_CODES, ProblemError } from '@mva/shared';

export async function handleMcpRequest(
  request: Request,
  response: Response,
  name: string,
  registerTools: (server: McpServer) => void,
): Promise<void> {
  // MCPA-03: no browser is a client of the server.
  if (request.header('Origin')) throw new ProblemError(ERROR_CODES.FORBIDDEN);
  // MCPA-04: no session to delete and no stream to open.
  if (request.method !== 'POST') throw new ProblemError(ERROR_CODES.METHOD_NOT_ALLOWED);
  const server = new McpServer({ name, version: '1.0.0' });
  registerTools(server);
  const transport = new StreamableHTTPServerTransport({ enableJsonResponse: true });
  response.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(request, response, request.body);
}
