/**
 * Reads the JSON body of a request and validates it with the schema of its operation (SEC-15, SEC-16).
 */
import type { Request } from 'firebase-functions/v2/https';
import type { z } from 'zod';
import { ERROR_CODES, ProblemError } from '@mva/shared';

export function readBody<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
  maxBytes: number,
): z.infer<Schema> {
  const rawBody = request.rawBody ?? Buffer.alloc(0);
  if (rawBody.length > maxBytes) throw new ProblemError(ERROR_CODES.PAYLOAD_TOO_LARGE);
  const body = parseJson(rawBody.length === 0 ? '{}' : rawBody.toString('utf8'));
  const parsed = schema.safeParse(body);
  if (parsed.success) return parsed.data;
  const violations = parsed.error.issues.map(issue => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
  throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new ProblemError(ERROR_CODES.MALFORMED_REQUEST);
  }
}
