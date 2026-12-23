/**
 * The routes of the function site: one POST path per operation (SITE-11). Only the service account of apps/web can
 * call it (SITE-10), so the routes check no key.
 */
import type { Request, Response } from 'firebase-functions/v2/https';
import {
  CONTACT_MAX_BODY_BYTES,
  ERROR_CODES,
  ProblemError,
  VISIT_MAX_BODY_BYTES,
} from '@mva/shared';
import type { Caller, Operation } from './http/operation.js';
import { readBody } from './http/read-body.js';
import {
  handlePublicMcpRequest,
  MCP_PATH,
  RESOURCE_PATH,
} from './public-mcp/handle-public-mcp-request.js';
import { writeProblem } from './http/write-problem.js';
import * as askQuestion from './operations/ask-question.js';
import * as createSession from './operations/create-session.js';
import * as deleteSession from './operations/delete-session.js';
import * as forgetReader from './operations/forget-reader.js';
import * as getArticle from './operations/get-article.js';
import * as getDocument from './operations/get-document.js';
import * as getGearList from './operations/get-gear-list.js';
import * as getNavigation from './operations/get-navigation.js';
import * as getPhoto from './operations/get-photo.js';
import * as getReaderQuota from './operations/get-reader-quota.js';
import * as inspectKnowledge from './operations/inspect-knowledge.js';
import * as getRoadtrip from './operations/get-roadtrip.js';
import * as getShowroom from './operations/get-showroom.js';
import * as getTranslation from './operations/get-translation.js';
import * as getTestimonyTopic from './operations/get-testimony-topic.js';
import * as listAnnouncements from './operations/list-announcements.js';
import * as listArticles from './operations/list-articles.js';
import * as listDocumentDates from './operations/list-document-dates.js';
import * as listDocuments from './operations/list-documents.js';
import * as listPhotos from './operations/list-photos.js';
import * as listReaderAnswers from './operations/list-reader-answers.js';
import * as listRoadtrips from './operations/list-roadtrips.js';
import * as listSheetLessons from './operations/list-sheet-lessons.js';
import * as listShowrooms from './operations/list-showrooms.js';
import * as listTranslations from './operations/list-translations.js';
import * as recordVisit from './operations/record-visit.js';
import * as searchDocuments from './operations/search-documents.js';
import * as sendContact from './operations/send-contact.js';

const MAX_BODY_BYTES = 64 * 1024;

const routes: Record<string, Operation> = {
  '/queries/get-navigation': getNavigation,
  '/queries/get-gear-list': getGearList,
  '/queries/list-announcements': listAnnouncements,
  '/queries/list-articles': listArticles,
  '/queries/get-article': getArticle,
  // DEC-299: the translated sheets.
  '/queries/list-translations': listTranslations,
  '/queries/get-translation': getTranslation,
  '/queries/list-showrooms': listShowrooms,
  '/queries/get-showroom': getShowroom,
  '/queries/list-roadtrips': listRoadtrips,
  '/queries/get-roadtrip': getRoadtrip,
  '/queries/list-photos': listPhotos,
  '/queries/get-photo': getPhoto,
  '/queries/get-testimony-topic': getTestimonyTopic,
  '/queries/list-documents': listDocuments,
  '/queries/get-document': getDocument,
  '/queries/list-document-dates': listDocumentDates,
  // DEC-358: the lessons of a sheet under « Continuer la lecture ».
  '/queries/list-sheet-lessons': listSheetLessons,
  '/queries/search-documents': searchDocuments,
  '/commands/ask-question': askQuestion,
  '/queries/list-reader-answers': listReaderAnswers,
  '/queries/get-reader-quota': getReaderQuota,
  '/queries/inspect-knowledge': inspectKnowledge,
  '/commands/create-session': createSession,
  '/commands/delete-session': deleteSession,
  '/commands/forget-reader': forgetReader,
  '/commands/record-visit': recordVisit,
  '/commands/send-contact': sendContact,
};

// VISIT-02: a measure of the audience is small; the other operations keep the limit of SEC-16.
const BODY_LIMITS: Record<string, number> = {
  '/commands/record-visit': VISIT_MAX_BODY_BYTES,
  '/commands/send-contact': CONTACT_MAX_BODY_BYTES,
};

export async function handleSiteRequest(request: Request, response: Response): Promise<void> {
  try {
    // MCPP-01, DEC-295: the public MCP server, forwarded by the site from /mcp and /.well-known.
    if (request.path === MCP_PATH || request.path === RESOURCE_PATH) {
      await handlePublicMcpRequest(request, response);
      return;
    }
    const operation = routes[request.path];
    if (!operation) throw new ProblemError(ERROR_CODES.PATH_NOT_FOUND);
    if (request.method !== 'POST') throw new ProblemError(ERROR_CODES.METHOD_NOT_ALLOWED);
    const input = readBody(
      request,
      operation.inputSchema,
      BODY_LIMITS[request.path] ?? MAX_BODY_BYTES,
    );
    response.json(await operation.execute(input, readCaller(request)));
  } catch (error) {
    writeProblem(response, error, request.path);
  }
}

// SITE-11: the web sends the session cookie of the reader and the address of the visitor when it has them.
function readCaller(request: Request): Caller {
  const caller: Caller = { actor: 'SITE' };
  const readerSession = request.header('X-Reader-Session');
  const visitorAddress = request.header('X-Visitor-Address');
  if (readerSession) caller.readerSession = readerSession;
  if (visitorAddress) caller.visitorAddress = visitorAddress;
  return caller;
}
