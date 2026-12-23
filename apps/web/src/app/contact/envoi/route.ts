/**
 * `/contact/envoi`: receives a message from the contact form (CONT-01) and forwards it to `send-contact` of the
 * function `site`. Drops known robots, enforces the body size limit and schema, and forwards only the visitor address
 * for rate limiting.
 */
import { CONTACT_MAX_BODY_BYTES, sendContactInput } from '@mva/shared';
import { sendContact } from '@/backend/contact';
import { isFromAnotherSite } from '@/backend/same-origin';
import { visitorAddressOf } from '@/backend/visitor-address';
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
  if (Number(request.headers.get('content-length') ?? 0) > CONTACT_MAX_BODY_BYTES) {
    return answer(413);
  }
  const text = await request.text();
  if (new TextEncoder().encode(text).length > CONTACT_MAX_BODY_BYTES) return answer(413);
  if (isRobot(request.headers.get('user-agent'))) return answer(204);
  const input = sendContactInput.safeParse(parseJson(text));
  if (!input.success) return answer(400);
  const outcome = await sendContact(input.data, visitorAddressOf(request.headers));
  if (outcome.ok) return answer(204);
  if (outcome.refusal.code === 'CONTACT_RATE_LIMITED') return answer(429);
  if (outcome.refusal.code === 'VALIDATION_FAILED') return answer(400);
  return answer(502);
}
