/**
 * `/mcp` (MCPP-01, DEC-295): the public MCP server of the site, the application « Ma Voiture Aménagée » of ChatGPT,
 * forwarded to the function `site`, which checks the token and answers.
 */
import { forwardMcp } from '@/backend/forward-mcp';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  return forwardMcp(request, '/mcp');
}

export async function GET(request: Request): Promise<Response> {
  return forwardMcp(request, '/mcp');
}

export async function DELETE(request: Request): Promise<Response> {
  return forwardMcp(request, '/mcp');
}
