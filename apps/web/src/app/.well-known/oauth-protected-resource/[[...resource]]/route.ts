/**
 * `/.well-known/oauth-protected-resource` and `/.well-known/oauth-protected-resource/mcp` (MCPP-03, RFC 9728): the
 * metadata of the public MCP server, that names the authorization server where ChatGPT gets its token.
 */
import { forwardMcp } from '@/backend/forward-mcp';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  return forwardMcp(request, '/mcp/resource');
}
