/**
 * `/mesure` (ANA-01): receives a measure of the audience from the browser, sent by `navigator.sendBeacon` in
 * `text/plain` (or `fetch` with `keepalive`), and forwards it to `record-visit` of the function `site`. It drops the
 * measures of the known robots, refuses a body of more than 16 KB or out of its schema, and answers `204` without a
 * body. It forwards the address of the visitor for the rate limit only, never the user agent nor the session.
 */
import { recordVisitInput, VISIT_MAX_BODY_BYTES } from '@mva/shared';
import { isFromAnotherSite } from '@/backend/same-origin';
import { visitorAddressOf } from '@/backend/visitor-address';
import { recordVisit } from '@/backend/visits';
import { isRobot } from '@/measure/bots';

function answer(status: number): Response {
  return new Response(null, { status, headers: { 'X-Robots-Tag': 'noindex' } });
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function POST(request: Request): Promise<Response> {
  if (isFromAnotherSite(request)) return answer(403);
  if (Number(request.headers.get('content-length') ?? 0) > VISIT_MAX_BODY_BYTES) return answer(413);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > VISIT_MAX_BODY_BYTES) return answer(413);
  if (isRobot(request.headers.get('user-agent'))) return answer(204);
  const input = recordVisitInput.safeParse(parseJson(text));
  if (!input.success) return answer(400);
  const outcome = await recordVisit(input.data, visitorAddressOf(request.headers));
  if (outcome.ok) return answer(204);
  return answer(outcome.refusal.code === 'VISIT_RATE_LIMITED' ? 429 : 400);
}
