/**
 * The routes of the function admin: the commands and queries of the corpus, and its MCP server. Every call carries
 * the administrator key, or the reading key for what it opens (SEC-42), checked before the body is used (SEC-01).
 */
import type { Request, Response } from 'firebase-functions/v2/https';
import { ERROR_CODES, ProblemError } from '@mva/shared';
import { hasKey } from './http/check-key.js';
import type { Operation } from './http/operation.js';
import { readBody } from './http/read-body.js';
import { writeProblem } from './http/write-problem.js';
import { handleMcpRequest } from './mcp/handle-mcp-request.js';
import { registerReadTools, registerWriteTools } from './mcp/tools.js';
import * as deleteKnowledge from './operations/delete-knowledge.js';
import * as ingestCommunities from './operations/ingest-communities.js';
import * as ingestGraph from './operations/ingest-graph.js';
import * as listEvents from './operations/list-events.js';
import * as publishArticles from './operations/publish-articles.js';
import * as publishDocuments from './operations/publish-documents.js';
import * as publishShowrooms from './operations/publish-showrooms.js';
import * as publishTestimonies from './operations/publish-testimonies.js';
import * as publishTranslations from './operations/publish-translations.js';
import * as publishTravels from './operations/publish-travels.js';
import * as recordAmazonEarnings from './operations/record-amazon-earnings.js';

const MAX_BODY_BYTES = 20 * 1024 * 1024;

const routes: Record<string, Operation> = {
  '/commands/ingest-graph': ingestGraph,
  '/commands/ingest-communities': ingestCommunities,
  '/commands/delete-knowledge': deleteKnowledge,
  '/commands/publish-articles': publishArticles,
  '/commands/publish-showrooms': publishShowrooms,
  '/commands/publish-travels': publishTravels,
  '/commands/publish-testimonies': publishTestimonies,
  '/commands/publish-documents': publishDocuments,
  '/commands/publish-translations': publishTranslations,
  '/commands/record-amazon-earnings': recordAmazonEarnings,
  '/queries/list-events': listEvents,
};

/** SEC-42: what the reading key opens, beside the reading tools of the MCP server. */
const READING_PATHS = new Set(['/queries/list-events']);

export type KeyDigests = { administrator: string; reading: string };

export async function handleAdminRequest(
  request: Request,
  response: Response,
  digests: KeyDigests,
): Promise<void> {
  try {
    const authorization = request.header('Authorization');
    const isAdministrator = hasKey(authorization, digests.administrator);
    if (!isAdministrator && !hasKey(authorization, digests.reading)) {
      throw new ProblemError(ERROR_CODES.UNAUTHORIZED);
    }
    if (request.path === '/mcp/admin') {
      await handleMcpRequest(request, response, 'mva-admin', server => {
        registerReadTools(server);
        // SEC-42: a caller with the reading key doesn't even see the other tools.
        if (isAdministrator) registerWriteTools(server);
      });
      return;
    }
    const operation = routes[request.path];
    if (!operation) throw new ProblemError(ERROR_CODES.PATH_NOT_FOUND);
    if (!isAdministrator && !READING_PATHS.has(request.path)) {
      throw new ProblemError(ERROR_CODES.FORBIDDEN);
    }
    if (request.method !== 'POST') throw new ProblemError(ERROR_CODES.METHOD_NOT_ALLOWED);
    const input = readBody(request, operation.inputSchema, MAX_BODY_BYTES);
    response.json(await operation.execute(input, { actor: 'ADMINISTRATOR' }));
  } catch (error) {
    writeProblem(response, error, request.path);
  }
}
