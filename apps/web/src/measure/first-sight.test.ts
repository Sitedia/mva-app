/** ANA-03: a page view opens the first time the page is seen, and only then. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { onFirstSight } from './first-sight';

class FakeDocument extends EventTarget {
  visibilityState = 'visible';
  become(state: 'visible' | 'hidden'): void {
    this.visibilityState = state;
    this.dispatchEvent(new Event('visibilitychange'));
  }
}

describe('the first sight of a page (ANA-03)', () => {
  let page: FakeDocument;
  const onSeen = vi.fn();
  beforeEach(() => {
    page = new FakeDocument();
    onSeen.mockClear();
    vi.stubGlobal('document', page);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('comes at once in a visible tab, and only once when the reader leaves and comes back', () => {
    onFirstSight(onSeen);
    expect(onSeen).toHaveBeenCalledOnce();
    page.become('hidden');
    page.become('visible');
    expect(onSeen).toHaveBeenCalledOnce();
  });

  it('waits for the reader in a hidden tab', () => {
    page.visibilityState = 'hidden';
    onFirstSight(onSeen);
    page.become('hidden');
    expect(onSeen).not.toHaveBeenCalled();
    page.become('visible');
    page.become('hidden');
    page.become('visible');
    expect(onSeen).toHaveBeenCalledOnce();
  });

  it('never comes for a page left before it was seen', () => {
    page.visibilityState = 'hidden';
    onFirstSight(onSeen)();
    page.become('visible');
    expect(onSeen).not.toHaveBeenCalled();
  });
});
