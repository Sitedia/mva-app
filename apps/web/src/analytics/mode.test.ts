import { describe, expect, it } from 'vitest';
import { postHogModeOf } from './mode';

const visitor = {
  consent: null,
  isExcludedDevice: false,
  hasPrivacySignal: false,
  isMeasureRefused: false,
};

describe('how PostHog runs in a browser (ANA-09, DEC-306)', () => {
  it('runs in full once the visitor accepted the statistics', () => {
    expect(postHogModeOf({ ...visitor, consent: { statistics: true } })).toBe('full');
  });

  it('counts anonymously a visitor who refused or has not chosen yet', () => {
    expect(postHogModeOf({ ...visitor, consent: { statistics: false } })).toBe('anonymous');
    expect(postHogModeOf(visitor)).toBe('anonymous');
  });

  it('stays off when the visitor refused the measure of the site, unless they accepted the statistics', () => {
    expect(postHogModeOf({ ...visitor, isMeasureRefused: true })).toBe('off');
    expect(
      postHogModeOf({ ...visitor, isMeasureRefused: true, consent: { statistics: true } }),
    ).toBe('full');
  });

  it('never runs under Global Privacy Control nor on an excluded device', () => {
    const accepted = { ...visitor, consent: { statistics: true } };
    expect(postHogModeOf({ ...accepted, hasPrivacySignal: true })).toBe('off');
    expect(postHogModeOf({ ...accepted, isExcludedDevice: true })).toBe('off');
  });
});
