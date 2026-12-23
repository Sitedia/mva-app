import { describe, expect, it } from 'vitest';
import { AGENT_KEY, isAgentTab } from './device';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: key => values.get(key) ?? null,
    key: index => [...values.keys()][index] ?? null,
    removeItem: key => void values.delete(key),
    setItem: (key, value) => void values.set(key, value),
  };
}

describe('isAgentTab (ANA-12)', () => {
  it('excludes a page opened with cf=claude, and the next pages of its tab', () => {
    const storage = memoryStorage();
    expect(isAgentTab('?cf=Claude', storage, false)).toBe(true);
    expect(storage.getItem(AGENT_KEY)).toBe('1');
    expect(isAgentTab('', storage, false)).toBe(true);
  });

  it('measures a reader, and the reader of a campaign', () => {
    expect(isAgentTab('', memoryStorage(), false)).toBe(false);
    expect(isAgentTab('?cf=c1', memoryStorage(), false)).toBe(false);
  });

  it('excludes a browser driven by an automation tool', () => {
    expect(isAgentTab('', memoryStorage(), true)).toBe(true);
  });

  it('excludes the page with cf=claude even without storage', () => {
    expect(isAgentTab('?cf=claude', null, false)).toBe(true);
  });
});
