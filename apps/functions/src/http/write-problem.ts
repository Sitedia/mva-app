/**
 * Turns an error into its HTTP answer: an RFC 9457 problem, or no body for 401 and 403 (SEC-25, API-41).
 */
import type { Response } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions';
import { ERROR_CODES, ProblemError, toProblem } from '@mva/shared';

export function writeProblem(response: Response, error: unknown, operation: string): void {
  const problemError =
    error instanceof ProblemError ? error : new ProblemError(ERROR_CODES.INTERNAL_ERROR);
  const status = problemError.definition.status;
  logProblem(problemError, error, operation);
  if (status === 401 || status === 403) {
    response.status(status).end();
    return;
  }
  response
    .status(status)
    .type('application/problem+json')
    .send(JSON.stringify(toProblem(problemError)));
}

// SEC-26, SEC-27: the code and the operation only, never the value received.
function logProblem(problemError: ProblemError, error: unknown, operation: string): void {
  const code = problemError.definition.code;
  if (code === ERROR_CODES.INTERNAL_ERROR.code) {
    logger.error('Operation failed', {
      operation,
      error: error instanceof Error ? error.message : 'unknown',
    });
    return;
  }
  if ([401, 403, 429].includes(problemError.definition.status)) {
    logger.warn('Call refused', { operation, code });
  }
}
