/** The route of the function watch: its MCP server, behind a key of its own (SEC-44). */
import type { Request, Response } from 'firebase-functions/v2/https';
import { ERROR_CODES, ProblemError } from '@mva/shared';
import { hasKey } from './http/check-key.js';
import { writeProblem } from './http/write-problem.js';
import { handleMcpRequest } from './mcp/handle-mcp-request.js';
import { registerWatchTools } from './mcp/watch-tools.js';

export async function handleWatchRequest(
  request: Request,
  response: Response,
  keyDigest: string,
): Promise<void> {
  try {
    if (!hasKey(request.header('Authorization'), keyDigest)) {
      throw new ProblemError(ERROR_CODES.UNAUTHORIZED);
    }
    if (request.path !== '/mcp/watch') throw new ProblemError(ERROR_CODES.PATH_NOT_FOUND);
    await handleMcpRequest(request, response, 'mva-watch', registerWatchTools);
  } catch (error) {
    writeProblem(response, error, request.path);
  }
}
