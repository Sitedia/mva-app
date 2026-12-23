/**
 * DS-06: the transitions between pages never raise an error in a browser that cannot paint them. React ignores the
 * view transition that the browser aborts, but recognizes it by its exact message, « Transition was aborted because of
 * invalid state », and Chrome now adds a detail (« . Prepaint layout check failed »), seen in the renderer of Google
 * Search Console: React then reported it as an uncaught error. The guard gives React the message it knows.
 */
const ABORTED = 'Transition was aborted because of invalid state';

/** The error of an aborted transition, with the exact message that React ignores; any other error unchanged. */
export function knownAbort(error: unknown): unknown {
  const isDetailedAbort =
    error instanceof Error &&
    error.name === 'InvalidStateError' &&
    error.message !== ABORTED &&
    error.message.startsWith(ABORTED);
  return isDetailedAbort ? new DOMException(ABORTED, 'InvalidStateError') : error;
}

/** The promise `ready` of a transition, rejected with the message that React knows. */
async function knownReady(ready: Promise<void>): Promise<void> {
  try {
    await ready;
  } catch (error) {
    throw knownAbort(error);
  }
}

/** Wraps `document.startViewTransition` so that the promise `ready` rejects with the message that React knows. */
export function guardViewTransitions(document: Document): void {
  type Start = (options?: unknown) => ViewTransition;
  const start = (document as { startViewTransition?: Start }).startViewTransition;
  if (typeof start !== 'function') return;
  const guarded: Start = options => {
    const transition = start.call(document, options);
    return {
      ready: knownReady(transition.ready),
      finished: transition.finished,
      updateCallbackDone: transition.updateCallbackDone,
      get types() {
        return transition.types;
      },
      skipTransition: () => transition.skipTransition(),
    } as ViewTransition;
  };
  Object.defineProperty(document, 'startViewTransition', {
    value: guarded,
    configurable: true,
    writable: true,
  });
}
