import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hedgedCalls, type HedgedOutcome } from '../src/clients/hedged-calls.js';

const PAUSES = [4000, 10_000];
const error: HedgedOutcome = { failure: 'unavailable', transient: true, cause: 'error' };
const quota: HedgedOutcome = { failure: 'quota', transient: true, cause: 'quota' };
const timeout: HedgedOutcome = { failure: 'unavailable', transient: false, cause: 'timeout' };

type Outcome = HedgedOutcome | { text: string };

/** A call whose n-th run answers `outcomes[n]` after its delay. */
function calls(...outcomes: [number, Outcome][]) {
  const signals: AbortSignal[] = [];
  const call = vi.fn((signal: AbortSignal) => {
    const [delay, outcome] = outcomes[signals.length]!;
    signals.push(signal);
    return new Promise<Outcome>(resolve => setTimeout(() => resolve(outcome), delay));
  });
  return { call, signals };
}

/** The outcome and the milliseconds that it took. */
async function run(call: (signal: AbortSignal) => Promise<Outcome>) {
  const start = Date.now();
  async function measure() {
    const outcome = await hedgedCalls(call, PAUSES);
    return { outcome, waited: Date.now() - start };
  }
  const result = measure();
  await vi.runAllTimersAsync();
  return result;
}

describe('hedgedCalls (LLM-06, DEC-379)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('calls once when the answer comes in time', async () => {
    const { call } = calls([2000, { text: 'a' }]);
    expect(await run(call)).toEqual({ outcome: { text: 'a' }, waited: 2000 });
    expect(call).toHaveBeenCalledTimes(1);
  });

  it('answers with the second call when the first one hangs, and aborts the first', async () => {
    const { call, signals } = calls([28_000, error], [2000, { text: 'b' }]);
    expect(await run(call)).toEqual({ outcome: { text: 'b' }, waited: 6000 });
    expect(call).toHaveBeenCalledTimes(2);
    expect(signals[0]!.aborted).toBe(true);
  });

  it('answers with the third call when two hang', async () => {
    const { call } = calls([28_000, error], [28_000, error], [2000, { text: 'c' }]);
    expect(await run(call)).toEqual({ outcome: { text: 'c' }, waited: 12_000 });
  });

  it('keeps the first call when it succeeds after the second has started', async () => {
    const { call } = calls([5000, { text: 'a' }], [9000, { text: 'b' }]);
    expect(await run(call)).toEqual({ outcome: { text: 'a' }, waited: 5000 });
  });

  it('starts the next call at once after a transient failure, and never more than three', async () => {
    const { call } = calls([100, error], [100, error], [100, error]);
    expect(await run(call)).toEqual({ outcome: error, waited: 300 });
    expect(call).toHaveBeenCalledTimes(3);
  });

  it('tells a refusal for quota at once, unless another call still runs', async () => {
    const alone = calls([300, quota]);
    expect(await run(alone.call)).toEqual({ outcome: quota, waited: 300 });
    const beside = calls([6000, { text: 'a' }], [300, quota]);
    expect(await run(beside.call)).toEqual({ outcome: { text: 'a' }, waited: 6000 });
  });

  it('starts nothing after a refusal for quota, neither by a timer nor after another failure', async () => {
    const late = calls([20_000, { text: 'a' }], [300, quota]);
    expect(await run(late.call)).toEqual({ outcome: { text: 'a' }, waited: 20_000 });
    expect(late.call).toHaveBeenCalledTimes(2);
    const failed = calls([5000, error], [300, quota]);
    expect(await run(failed.call)).toEqual({ outcome: error, waited: 5000 });
    expect(failed.call).toHaveBeenCalledTimes(2);
  });

  it('ends on a timeout: the reader never waits longer than the first call may last', async () => {
    const { call } = calls([30_000, timeout], [40_000, error], [40_000, error]);
    expect(await run(call)).toEqual({ outcome: timeout, waited: 30_000 });
  });
});
