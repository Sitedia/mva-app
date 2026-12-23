/**
 * Forwards a request of the public MCP server (MCPP-01, DEC-295) to the function `site`, as it is: the site keeps no
 * logic of it. The token of the reader goes in `X-Mcp-Authorization`, since `Authorization` carries the identity of
 * the site (SITE-10); the answer comes back with its status, its body, and the headers that MCP needs.
 */
import 'server-only';
import { readSettings } from '@/settings/settings';
import { authorizationOf } from './call-site';

// MCPP-01: a message of MCP is small; a larger body is refused before it leaves the site.
const MAX_BODY_BYTES = 64 * 1024;
const FORWARDED_ANSWER_HEADERS = ['content-type', 'www-authenticate', 'allow', 'mcp-session-id'];

export async function forwardMcp(
  request: Request,
  path: '/mcp' | '/mcp/resource',
): Promise<Response> {
  const body = request.method === 'POST' ? await request.text() : undefined;
  if (body !== undefined && new TextEncoder().encode(body).length > MAX_BODY_BYTES) {
    return new Response(null, { status: 413 });
  }
  const { siteFunctionUrl } = readSettings();
  const headers: Record<string, string> = { ...(await authorizationOf(siteFunctionUrl)) };
  for (const name of ['content-type', 'accept', 'mcp-protocol-version']) {
    const value = request.headers.get(name);
    if (value) headers[name] = value;
  }
  const bearer = request.headers.get('authorization');
  if (bearer) headers['X-Mcp-Authorization'] = bearer;
  const answer = await fetch(`${siteFunctionUrl}${path}`, {
    method: request.method,
    headers,
    ...(body !== undefined && { body }),
    cache: 'no-store',
  });
  const answerHeaders = new Headers({ 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' });
  for (const name of FORWARDED_ANSWER_HEADERS) {
    const value = answer.headers.get(name);
    if (value) answerHeaders.set(name, value);
  }
  return new Response(await answer.arrayBuffer(), {
    status: answer.status,
    headers: answerHeaders,
  });
}
