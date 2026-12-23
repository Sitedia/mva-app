/**
 * PostHog, in its EU region, relayed under `/relais/` (ANA-08, ANA-09). Its library is downloaded once the browser is
 * idle, then runs in the mode of `postHogModeOf` (DEC-306): in full once the visitor accepted the statistics (cookies,
 * the recording of the sessions, every input masked); anonymous otherwise, in its cookieless mode, which stores nothing
 * in the browser but the choice and counts the visitors by a hash computed on its servers, without recording; off on the
 * workstation, on a device of the administrator, under Global Privacy Control, or when the measure is refused.
 * `startPostHog` applies the mode of the moment, at each change of the choice; `stopPostHog` silences it in the tab of
 * the administrator who just signed in. Google Analytics follows the full mode, and it alone (ANA-14).
 */
import type { CaptureResult, PostHog } from 'posthog-js';
import { hasPrivacySignal, isMeasureRefused } from '@/measure/identifiers';
import { isExcludedDevice } from '@/measure/device';
import { readConsent } from './consent';
import { applyGoogleAnalytics } from './google-analytics';
import { postHogEventOf, withMeasuredAddress } from './mirror';
import { postHogModeOf, type PostHogMode } from './mode';

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? '';

let loading: Promise<PostHog> | undefined;
let posthog: PostHog | undefined;
let mode: PostHogMode = 'off';
// The events sent before the library started; they leave at its start, or never when it stays off.
const waiting: {
  event: ProductEvent;
  properties: Record<string, string | number | boolean | null>;
}[] = [];
// The errors of the pages met before the library started (ANA-13); they leave with the waiting events.
const waitingErrors: unknown[] = [];
// The identifier of each page view of the site, drawn for PostHog alone (ANA-10).
const pageViews = new Map<string, string>();

/** Downloads the library once. */
function loadPostHog(): Promise<PostHog> | undefined {
  if (!KEY || isExcludedDevice()) return undefined;
  loading ??= loadLibrary();
  return loading;
}

async function loadLibrary(): Promise<PostHog> {
  const module = await import('posthog-js');
  return module.default;
}

/** The mode that the choices of this browser ask for now. */
export function currentPostHogMode(): PostHogMode {
  const storage = localStorageOrNull();
  return postHogModeOf({
    consent: readConsent(storage, Date.now()),
    isExcludedDevice: !KEY || isExcludedDevice(),
    hasPrivacySignal: hasPrivacySignal(),
    isMeasureRefused: isMeasureRefused(storage, false),
  });
}

/** Starts PostHog, or moves it to the mode that the choices of the visitor ask for now. */
export async function startPostHog(): Promise<void> {
  const next = currentPostHogMode();
  // ANA-14: Google Analytics runs only once the visitor accepted, like PostHog in full.
  applyGoogleAnalytics(next === 'full');
  if (next === 'off') {
    stopPostHog();
    return;
  }
  const library = await loadPostHog();
  if (!library) return;
  // A choice made while the library was downloading wins: read it again.
  const wanted = currentPostHogMode();
  if (wanted === mode && posthog) return;
  mode = wanted;
  if (!posthog) {
    library.init(KEY, {
      api_host: '/relais',
      ui_host: 'https://eu.posthog.com',
      capture_pageview: 'history_change',
      person_profiles: 'identified_only',
      // DEC-306: nothing is stored nor sent before `opt_in_capturing` (full) or `opt_out_capturing` (anonymous).
      cookieless_mode: 'on_reject',
      // ANA-09: every input is masked, and an element marked ph-no-capture (the questions of the account) is not recorded.
      // The photo at 360 degrees is a canvas, recorded since DEC-347 (the project of PostHog turns it on), in few, small
      // images: they leave from the phone of the reader.
      session_recording: {
        maskAllInputs: true,
        captureCanvas: { canvasFps: 2, canvasQuality: '0.2' },
        canvasCapture: { resolutionScale: 0.6 },
      },
      // The recording starts on the acceptance only, never for an anonymous visitor.
      disable_session_recording: true,
      // ANA-13: the uncaught errors and the rejected promises; never the console, whose messages hold anything.
      capture_exceptions: {
        capture_unhandled_errors: true,
        capture_unhandled_rejections: true,
        capture_console_errors: false,
      },
      before_send: keepEvent,
    });
    posthog = library;
  }
  if (mode === 'full') {
    library.opt_in_capturing({ captureEventName: false });
    library.startSessionRecording();
  } else {
    // PostHog stops the recording, forgets the identifier and the cookies, and counts the visitor without them.
    library.opt_out_capturing();
  }
  for (const { event, properties } of waiting.splice(0)) capturePostHogEvent(event, properties);
  for (const error of waitingErrors.splice(0)) capturePostHogError(error);
}

/** An event leaves only in the mode of the moment: never off, never anonymous once the visitor accepted. */
function keepEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event || mode === 'off' || currentPostHogMode() === 'off') return null;
  const isAnonymous = event.properties['$cookieless_mode'] === true;
  if (mode === 'full' && isAnonymous) return null;
  // ANA-10: a copy of a measure carries the address of the page it measures, not the one of the next page.
  return {
    ...event,
    properties: withMeasuredAddress(event.event, event.properties, location.origin),
  };
}

/** The administrator signed in, or the visitor refused the measure: PostHog sends nothing more from this tab. */
export function stopPostHog(): void {
  applyGoogleAnalytics(false);
  if (mode === 'off') return;
  mode = 'off';
  posthog?.stopSessionRecording();
}

/** ANA-10: a measure of the site, copied to PostHog when it runs. */
export function captureInPostHog(measure: Record<string, unknown>): void {
  if (!posthog || mode === 'off' || isExcludedDevice()) return;
  const pageView = typeof measure['pageView'] === 'string' ? measure['pageView'] : '';
  let postHogPageView = pageViews.get(pageView);
  if (!postHogPageView) {
    postHogPageView = crypto.randomUUID();
    pageViews.set(pageView, postHogPageView);
  }
  const copy = postHogEventOf(measure, postHogPageView);
  if (copy) posthog.capture(copy.event, copy.properties);
}

/**
 * ANA-11, DEC-255, DEC-256: an event of the conversation with Léo, of an account, of « Ma liste », or of the installation, for PostHog
 * alone, when it runs (the measure of the site doesn't know it). Its properties are codes and numbers, never a text that
 * the visitor wrote nor an email.
 */
export function capturePostHogEvent(
  event: ProductEvent,
  properties: Record<string, string | number | boolean | null>,
): void {
  // The library starts when the browser is idle: an event of the opening of a page waits for it.
  if (!posthog) {
    if (waiting.length < 20) waiting.push({ event, properties });
    return;
  }
  if (mode === 'off' || isExcludedDevice()) return;
  posthog.capture(event, properties);
}

/** ANA-13: an error of a page, for PostHog alone, when it runs; an error met before the library started waits for it. */
export function capturePostHogError(error: unknown): void {
  if (!posthog) {
    if (waitingErrors.length < 10) waitingErrors.push(error);
    return;
  }
  if (mode === 'off' || isExcludedDevice()) return;
  posthog.captureException(error);
}

/** ANA-13: keeps the uncaught errors until the library, which starts late, listens to them itself. */
export function watchEarlyErrors(): void {
  globalThis.addEventListener('error', event => {
    if (!posthog) capturePostHogError(event.error ?? event.message);
  });
  globalThis.addEventListener('unhandledrejection', event => {
    if (!posthog) capturePostHogError(event.reason);
  });
}

/** ANA-11: the events of the steps of the AARRR metrics: the conversation, the accounts, the sharing, the installation. */
export type ProductEvent =
  | 'question_asked'
  | 'answer_shown'
  | 'answer_refused'
  // DEC-333: the window of Léo opened, by its button or by the chip of a chapter.
  | 'chat_opened'
  | 'chip_clicked'
  | 'answer_shared'
  | 'signed_up'
  | 'signed_in'
  // DEC-371: a sign-in started, then given up by the visitor or refused.
  | 'sign_in_started'
  | 'sign_in_abandoned'
  | 'sign_in_failed'
  | 'app_installed'
  // PWA-03: the answer to the installation that the browser offers from the second visit.
  | 'app_install_prompt_answered'
  // GLIST-08: « Ma liste » and the end of a sheet.
  | 'list_opened'
  | 'list_item_checked'
  | 'list_shared'
  | 'page_shared'
  | 'contact_sent';

/** The browser of a visitor who accepted the statistics, where PostHog runs in full or is about to. */
export function isPostHogConsented(): boolean {
  const consent = readConsent(localStorageOrNull(), Date.now());
  return Boolean(KEY) && !isExcludedDevice() && consent?.statistics === true;
}

export function localStorageOrNull(): Storage | null {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}
