/**
 * The paths of the site that another host answers: the handler of Firebase Authentication (ACC-06), and PostHog, under
 * a path that names no analytics tool (ANA-09). SEC-37: they are relayed here rather than by the rewrites of
 * `next.config.ts`, which send every header of the request: the session of the reader never leaves the site.
 */
import { NextResponse, type NextRequest } from 'next/server';

const PRIVATE_HEADERS = ['cookie', 'authorization'];

const POSTHOG_ASSETS = 'https://eu-assets.i.posthog.com';
const POSTHOG = 'https://eu.i.posthog.com';

function firebaseHandler(): string {
  const config = JSON.parse(process.env.NEXT_PUBLIC_FIREBASE_CONFIG ?? '{}') as {
    projectId?: string;
  };
  return `https://${config.projectId ?? ''}.firebaseapp.com`;
}

function targetOf(pathname: string): string | null {
  if (pathname.startsWith('/__/')) return `${firebaseHandler()}${pathname}`;
  if (!pathname.startsWith('/relais/')) return null;
  const path = pathname.slice('/relais'.length);
  return `${path.startsWith('/static/') ? POSTHOG_ASSETS : POSTHOG}${path}`;
}

export function relay(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  const target = targetOf(pathname);
  if (!target) return null;
  const headers = new Headers(request.headers);
  for (const name of PRIVATE_HEADERS) headers.delete(name);
  const response = NextResponse.rewrite(new URL(`${target}${search}`), { request: { headers } });
  // A page answered by PostHog would run as a page of the site: it may run nothing.
  if (!pathname.startsWith('/__/')) {
    response.headers.set('Content-Security-Policy', "default-src 'none'; sandbox");
    response.headers.set('X-Content-Type-Options', 'nosniff');
  }
  return response;
}
