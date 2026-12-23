/** PWA-03: the browser offers the installation from the second visit, never during the first one. */
import { describe, expect, it } from 'vitest';
import { isReturningSession } from './install-offer';

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

describe('the offer of the installation (PWA-03)', () => {
  it('is held back during the whole first visit', () => {
    const local = storage();
    const session = storage();
    expect(isReturningSession(local, session)).toBe(false);
    expect(isReturningSession(local, session)).toBe(false);
  });

  it('is left to the browser on every page of the next visits', () => {
    const local = storage();
    isReturningSession(local, storage());
    const second = storage();
    expect(isReturningSession(local, second)).toBe(true);
    expect(isReturningSession(local, second)).toBe(true);
  });

  it('is held back when the browser refuses the storage', () => {
    const refusing = {
      getItem: () => {
        throw new Error('refused');
      },
      setItem: () => {
        throw new Error('refused');
      },
    };
    expect(isReturningSession(null, null)).toBe(false);
    expect(isReturningSession(refusing, refusing)).toBe(false);
  });
});
