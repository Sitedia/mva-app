import { describe, expect, it } from 'vitest';
import {
  isMeasureRefused,
  readVisit,
  readVisitor,
  setMeasureRefused,
  touchVisit,
  VISIT_IDLE_MILLISECONDS,
  VISITOR_LIFE_MILLISECONDS,
} from './identifiers';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: key => values.get(key) ?? null,
    key: index => [...values.keys()][index] ?? null,
    removeItem: key => values.delete(key),
    setItem: (key, value) => values.set(key, value),
  };
}

function refuse(): never {
  throw new Error('SecurityError');
}

function blockedStorage(): Storage {
  return { ...memoryStorage(), getItem: refuse, setItem: refuse, removeItem: refuse };
}

function counter(): () => string {
  let count = 0;
  return () => {
    count += 1;
    return `id-${count}`;
  };
}

describe('readVisitor (ANA-02)', () => {
  it('keeps the visitor 13 months from its creation, never extended by a visit', () => {
    const storage = memoryStorage();
    const newId = counter();
    expect(readVisitor(storage, 0, newId)).toBe('id-1');
    expect(readVisitor(storage, VISITOR_LIFE_MILLISECONDS - 1, newId)).toBe('id-1');
    expect(readVisitor(storage, VISITOR_LIFE_MILLISECONDS, newId)).toBe('id-2');
    expect(JSON.parse(storage.getItem('mva.visitor') ?? '')).toEqual({
      id: 'id-2',
      created: VISITOR_LIFE_MILLISECONDS,
    });
  });

  it('draws an identifier for the page alone without storage', () => {
    const newId = counter();
    expect(readVisitor(blockedStorage(), 0, newId)).toBe('id-1');
    expect(readVisitor(null, 0, newId)).toBe('id-2');
  });
});

describe('readVisit (ANA-02)', () => {
  it('keeps the visit while the reader is active, and opens a new one after 30 minutes idle', () => {
    const storage = memoryStorage();
    const newId = counter();
    expect(readVisit(storage, 0, newId)).toEqual({ id: 'id-1', isNew: true });
    expect(readVisit(storage, VISIT_IDLE_MILLISECONDS - 1, newId)).toEqual({
      id: 'id-1',
      isNew: false,
    });
    touchVisit(storage, 'id-1', 2 * VISIT_IDLE_MILLISECONDS - 2);
    expect(readVisit(storage, 3 * VISIT_IDLE_MILLISECONDS - 3, newId).isNew).toBe(false);
    expect(readVisit(storage, 5 * VISIT_IDLE_MILLISECONDS, newId)).toEqual({
      id: 'id-2',
      isNew: true,
    });
  });
});

describe('isMeasureRefused (ANA-05)', () => {
  it('follows the choice of the visitor and the signal Global Privacy Control', () => {
    const storage = memoryStorage();
    expect(isMeasureRefused(storage, false)).toBe(false);
    expect(isMeasureRefused(storage, true)).toBe(true);
    setMeasureRefused(storage, true);
    expect(storage.getItem('mva.measure')).toBe('off');
    expect(isMeasureRefused(storage, false)).toBe(true);
    setMeasureRefused(storage, false);
    expect(isMeasureRefused(storage, false)).toBe(false);
  });

  it('measures a browser whose storage is blocked, unless it sends the signal', () => {
    expect(isMeasureRefused(blockedStorage(), false)).toBe(false);
    expect(isMeasureRefused(null, true)).toBe(true);
  });
});
