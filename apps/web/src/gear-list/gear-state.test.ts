import { describe, expect, it } from 'vitest';
import {
  EMPTY_STATE,
  isEmptyState,
  MAX_NOTES,
  stateOfText,
  textOfState,
  withReady,
} from './gear-state';

describe('the state of « Ma liste »', () => {
  it('GLIST-03: keeps what the reader did, and reads it back', () => {
    const checked = withReady(EMPTY_STATE, 'lampe-frontale', true);
    const state = { ...checked, notes: 'Mesurer le coffre.\nAcheter une lampe.' };
    expect(stateOfText(textOfState(state))).toEqual(state);
    expect(isEmptyState(state)).toBe(false);
    expect(isEmptyState(withReady(checked, 'lampe-frontale', false))).toBe(true);
  });

  it('GLIST-03: reads the cookie of the first version, with its items added and taken off, and its types', () => {
    const own = [{ label: 'Jeu de cartes', isReady: false }];
    const first = { ready: 'briquet', added: 'gourde', removed: 'tasse', choices: { a: 'b' }, own };
    expect(stateOfText(JSON.stringify(first))).toEqual({ ...EMPTY_STATE, ready: ['briquet'] });
  });

  it('GLIST-03: ignores a broken text, a code of another shape, and observations too long', () => {
    expect(stateOfText(undefined)).toBeNull();
    expect(stateOfText('{')).toBeNull();
    const text = textOfState({ ...EMPTY_STATE, ready: ['<script>', 'briquet'] });
    expect(stateOfText(text)?.ready).toEqual(['briquet']);
    const long = textOfState({ ...EMPTY_STATE, notes: 'a'.repeat(MAX_NOTES + 1) });
    expect(stateOfText(long)).toBeNull();
  });
});
