/**
 * LLM-06, DEC-379: the same call started again beside the first one when it is late, so that a provider that leaves one
 * call hanging doesn't make the reader wait for its failure (28 seconds on 2026-12-22, for a usual answer in two). The
 * first success wins and the others are aborted; the number of calls is bounded by the pauses.
 */
export type HedgedOutcome = { failure: string; transient: boolean; cause: string };

/**
 * Runs `call`, then once more after each of the `pauses` (milliseconds, counted from the start) as long as no call has
 * succeeded. A transient failure starts the next call at once. A failure that another call can't repair (a timeout, a
 * refused answer) ends the wait; after a refusal for quota nothing starts any more, but the calls still running may succeed.
 */
export function hedgedCalls<T extends object, F extends HedgedOutcome>(
  call: (signal: AbortSignal) => Promise<T | F>,
  pauses: readonly number[],
): Promise<T | F> {
  const controller = new AbortController();
  return new Promise((resolve, reject) => {
    let running = 0;
    let started = 0;
    let isOver = false;
    let isQuotaRefused = false;
    const timers: NodeJS.Timeout[] = [];

    function finish(end: () => void): void {
      if (isOver) return;
      isOver = true;
      for (const timer of timers) clearTimeout(timer);
      end();
      controller.abort();
    }

    async function start(rank: number): Promise<void> {
      // A call already started early, after a failure, isn't started again by its timer.
      if (isOver || isQuotaRefused || rank < started) return;
      started = rank + 1;
      running += 1;
      let outcome: T | F;
      try {
        outcome = await call(controller.signal);
      } catch (error) {
        finish(() => reject(error as Error));
        return;
      }
      running -= 1;
      if (isFailure(outcome) && outcome.cause === 'quota') isQuotaRefused = true;
      if (!isFailure(outcome) || !outcome.transient) finish(() => resolve(outcome));
      else if (!isQuotaRefused && started <= pauses.length) void start(started);
      else if (running === 0) finish(() => resolve(outcome));
    }

    void start(0);
    for (const [index, pause] of pauses.entries()) {
      timers.push(setTimeout(() => void start(index + 1), pause));
    }
  });
}

function isFailure<T extends object, F extends HedgedOutcome>(outcome: T | F): outcome is F {
  return 'failure' in outcome;
}
