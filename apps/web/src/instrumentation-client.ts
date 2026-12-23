/**
 * The instrumentation of the browser, read by Next.js before the application starts. NAV-04: each navigation of the
 * router tells the progress bar that it starts, before the server has answered. DS-06: a view transition that the
 * browser aborts never raises an error. ANA-13: the errors are kept for PostHog from the first one.
 */
import { watchEarlyErrors } from '@/analytics/posthog';
import { NAVIGATION_START_EVENT } from '@/components/layout/navigation-progress-event';
import { guardViewTransitions } from '@/components/layout/view-transition-guard';

watchEarlyErrors();
guardViewTransitions(document);

export function onRouterTransitionStart(url: string): void {
  globalThis.dispatchEvent(new CustomEvent(NAVIGATION_START_EVENT, { detail: url }));
}
