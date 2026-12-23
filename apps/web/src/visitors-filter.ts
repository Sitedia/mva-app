/**
 * SEC-43: DEV answers the addresses of `ALLOWED_ADDRESSES` only, a secret, since the address of a home is
 * personal data. Production says `*`. A missing setting closes the site: forgetting it never opens DEV.
 */
import { NextResponse, type NextRequest } from 'next/server';
import { visitorAddressOf } from './backend/visitor-address';

export function refuseStranger(request: NextRequest): NextResponse | null {
  // The workstation: `next dev`.
  if (process.env['NODE_ENV'] === 'development') return null;
  const setting = process.env['ALLOWED_ADDRESSES'] ?? '';
  const allowed = new Set(setting.split(',').map(entry => entry.trim()));
  if (allowed.has('*')) return null;
  const address = visitorAddressOf(request.headers);
  if (address && allowed.has(address)) return null;
  return new NextResponse('Accès réservé.', {
    status: 403,
    headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
