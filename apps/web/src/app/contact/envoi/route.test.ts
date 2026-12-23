/**
 * The `/contact/envoi` Route Handler: size limit, robot filtering, Zod validation, forwarding of X-Forwarded-For, and
 * HTTP status mapping.
 */
import { CONTACT_MAX_BODY_BYTES } from '@mva/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendContactMock = vi.fn();

vi.mock('@/backend/contact', () => ({
  sendContact: (...parameters: unknown[]) => sendContactMock(...parameters),
}));

const { POST } = await import('./route');

function makeRequest(body: unknown, headers: Record<string, string> = {}): Request {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  return new Request('https://ma-voiture-amenagee.fr/contact/envoi', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      ...headers,
    },
    body: payload,
  });
}

const VALID_BODY = {
  subject: 'trips',
  name: 'Cédric',
  email: 'lecteur@example.com',
  message: 'Bonjour, super blog sur les voitures aménagées !',
  language: 'fr',
  website: '',
};

describe('POST /contact/envoi', () => {
  beforeEach(() => {
    sendContactMock.mockReset();
  });

  it('forwards a valid contact message with the address that App Hosting appended, and returns 204', async () => {
    sendContactMock.mockResolvedValue({ ok: true, value: {} });
    const response = await POST(
      makeRequest(VALID_BODY, { 'x-forwarded-for': '6.6.6.6, 198.51.100.7,10.0.0.1,10.0.0.2' }),
    );
    expect(response.status).toBe(204);
    expect(sendContactMock).toHaveBeenCalledWith(VALID_BODY, '198.51.100.7');
  });

  it('drops known robots silently with 204 without calling the backend', async () => {
    const response = await POST(makeRequest(VALID_BODY, { 'user-agent': 'Googlebot/2.1' }));
    expect(response.status).toBe(204);
    expect(sendContactMock).not.toHaveBeenCalled();
  });

  it('rejects oversized bodies with 413', async () => {
    const oversized = JSON.stringify({
      ...VALID_BODY,
      message: 'a'.repeat(CONTACT_MAX_BODY_BYTES + 100),
    });
    const response = await POST(makeRequest(oversized));
    expect(response.status).toBe(413);
    expect(sendContactMock).not.toHaveBeenCalled();
  });

  it('rejects malformed or invalid payloads with 400', async () => {
    const malformed = await POST(makeRequest('not-json'));
    expect(malformed.status).toBe(400);
    const badEmail = await POST(makeRequest({ ...VALID_BODY, email: 'bad' }));
    expect(badEmail.status).toBe(400);
    expect(sendContactMock).not.toHaveBeenCalled();
  });

  it('maps CONTACT_RATE_LIMITED to 429 and other backend refusals to 502', async () => {
    sendContactMock.mockResolvedValue({
      ok: false,
      refusal: { code: 'CONTACT_RATE_LIMITED', message: 'rate limited' },
    });
    const limited = await POST(makeRequest(VALID_BODY));
    expect(limited.status).toBe(429);

    sendContactMock.mockResolvedValue({
      ok: false,
      refusal: { code: 'INTERNAL_ERROR', message: 'boom' },
    });
    const failed = await POST(makeRequest(VALID_BODY));
    expect(failed.status).toBe(502);
  });
});
