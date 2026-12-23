/**
 * DS-06: an aborted view transition reaches React with the message it ignores.
 */
import { describe, expect, it } from 'vitest';
import { guardViewTransitions, knownAbort } from './view-transition-guard';

const ABORTED = 'Transition was aborted because of invalid state';

function invalidState(message: string): Error {
  return new DOMException(message, 'InvalidStateError');
}

describe('knownAbort (DS-06)', () => {
  it('gives the exact message of an aborted transition, without the detail of Chrome', () => {
    const error = knownAbort(invalidState(`${ABORTED}. Prepaint layout check failed`)) as Error;
    expect(error.name).toBe('InvalidStateError');
    expect(error.message).toBe(ABORTED);
  });

  it('leaves any other error unchanged', () => {
    const other = invalidState(
      'View transition was wasSkipped because document visibility state is hidden.',
    );
    expect(knownAbort(other)).toBe(other);
    const type = new TypeError(`${ABORTED}. Prepaint layout check failed`);
    expect(knownAbort(type)).toBe(type);
  });
});

describe('guardViewTransitions (DS-06)', () => {
  it('rejects ready with the known message, and keeps the rest of the transition', async () => {
    const finished = Promise.resolve();
    let wasSkipped = false;
    const document = {
      startViewTransition: () => ({
        ready: Promise.reject(invalidState(`${ABORTED}. Prepaint layout check failed`)),
        finished,
        updateCallbackDone: finished,
        types: new Set<string>(),
        skipTransition: () => {
          wasSkipped = true;
        },
      }),
    } as unknown as Document;
    guardViewTransitions(document);
    const transition = document.startViewTransition();
    await expect(transition.ready).rejects.toMatchObject({ message: ABORTED });
    expect(transition.finished).toBe(finished);
    transition.skipTransition();
    expect(wasSkipped).toBe(true);
  });

  it('does nothing in a browser without view transitions', () => {
    const document = {} as Document;
    guardViewTransitions(document);
    expect('startViewTransition' in document).toBe(false);
  });
});
