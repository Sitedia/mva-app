/**
 * ANA-13: the errors of a page reach PostHog, those met before its library started included, and never when it is off.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const library = vi.hoisted(() => ({
  init: vi.fn(),
  opt_in_capturing: vi.fn(),
  opt_out_capturing: vi.fn(),
  startSessionRecording: vi.fn(),
  stopSessionRecording: vi.fn(),
  capture: vi.fn(),
  captureException: vi.fn(),
}));
vi.mock('posthog-js', () => ({ default: library }));
vi.mock('@/measure/device', () => ({ isExcludedDevice: () => false }));
const privacy = vi.hoisted(() => ({ hasSignal: false }));
vi.mock('@/measure/identifiers', () => ({
  hasPrivacySignal: () => privacy.hasSignal,
  isMeasureRefused: () => false,
}));
const choice = vi.hoisted(() => ({ statistics: null as boolean | null }));
vi.mock('./consent', () => ({
  readConsent: () => (choice.statistics === null ? null : { statistics: choice.statistics }),
}));
const googleAnalytics = vi.hoisted(() => ({ apply: vi.fn() }));
vi.mock('./google-analytics', () => ({ applyGoogleAnalytics: googleAnalytics.apply }));

describe('ANA-13: the errors of a page', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_test');
    privacy.hasSignal = false;
    choice.statistics = null;
  });

  it('sends an error met before the start once the library runs, then the next ones at once', async () => {
    const { capturePostHogError, startPostHog } = await import('./posthog');
    const early = new Error('early');
    const late = new Error('late');
    capturePostHogError(early);
    expect(library.captureException).not.toHaveBeenCalled();
    await startPostHog();
    expect(library.captureException).toHaveBeenCalledExactlyOnceWith(early);
    capturePostHogError(late);
    expect(library.captureException).toHaveBeenLastCalledWith(late);
  });

  it('captures the uncaught errors and the rejected promises, not the console', async () => {
    const { startPostHog } = await import('./posthog');
    await startPostHog();
    expect(library.init.mock.calls[0]?.[1]).toMatchObject({
      capture_exceptions: {
        capture_unhandled_errors: true,
        capture_unhandled_rejections: true,
        capture_console_errors: false,
      },
    });
  });

  it('records the canvases in few and small images (DEC-347), every input masked', async () => {
    const { startPostHog } = await import('./posthog');
    await startPostHog();
    expect(library.init.mock.calls[0]?.[1]).toMatchObject({
      session_recording: {
        maskAllInputs: true,
        captureCanvas: { canvasFps: 2, canvasQuality: '0.2' },
        canvasCapture: { resolutionScale: 0.6 },
      },
    });
  });

  it('sends nothing under Global Privacy Control', async () => {
    privacy.hasSignal = true;
    const { capturePostHogError, startPostHog } = await import('./posthog');
    capturePostHogError(new Error('early'));
    await startPostHog();
    capturePostHogError(new Error('late'));
    expect(library.captureException).not.toHaveBeenCalled();
  });

  it('sends nothing more once stopped', async () => {
    const { capturePostHogError, startPostHog, stopPostHog } = await import('./posthog');
    await startPostHog();
    stopPostHog();
    capturePostHogError(new Error('late'));
    expect(library.captureException).not.toHaveBeenCalled();
  });
});

describe('ANA-14: Google Analytics follows the full mode of PostHog', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_test');
    privacy.hasSignal = false;
    choice.statistics = null;
  });

  it('stays off before the choice and after a refusal, while PostHog counts anonymously', async () => {
    const { startPostHog } = await import('./posthog');
    await startPostHog();
    choice.statistics = false;
    await startPostHog();
    expect(googleAnalytics.apply).toHaveBeenCalled();
    expect(googleAnalytics.apply.mock.calls.every(([isOn]) => isOn === false)).toBe(true);
  });

  it('starts on the acceptance, and stops when the consent is withdrawn', async () => {
    const { startPostHog } = await import('./posthog');
    choice.statistics = true;
    await startPostHog();
    expect(googleAnalytics.apply).toHaveBeenLastCalledWith(true);
    choice.statistics = false;
    await startPostHog();
    expect(googleAnalytics.apply).toHaveBeenLastCalledWith(false);
  });

  it('stays off under Global Privacy Control, even after an acceptance', async () => {
    privacy.hasSignal = true;
    choice.statistics = true;
    const { startPostHog } = await import('./posthog');
    await startPostHog();
    expect(googleAnalytics.apply).toHaveBeenCalled();
    expect(googleAnalytics.apply.mock.calls.every(([isOn]) => isOn === false)).toBe(true);
  });

  it('stops in the tab of the administrator who just signed in', async () => {
    choice.statistics = true;
    const { startPostHog, stopPostHog } = await import('./posthog');
    await startPostHog();
    stopPostHog();
    expect(googleAnalytics.apply).toHaveBeenLastCalledWith(false);
  });
});
