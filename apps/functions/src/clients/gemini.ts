/**
 * Gemini on Vertex AI: one call that answers a JSON text, with a timeout and one retry on a transient error
 * (LLM-05, LLM-06); a refusal for quota (429) is retried twice, after a pause (SEC-22, DEC-255), unless the caller has
 * a lighter model to fall back on (DEC-259). A call that a reader waits for is started again beside the first one when it
 * is late (DEC-379).
 */
import { ApiError, FinishReason, GoogleGenAI, ThinkingLevel } from '@google/genai';
import { logger } from 'firebase-functions';
import { settings } from '../settings.js';
import { hedgedCalls } from './hedged-calls.js';

export type GenerationRequest = {
  /** The model, CHAT_MODEL by default; CHAT_FALLBACK_MODEL after a refusal for quota (DEC-259). */
  model?: string;
  systemInstruction: string;
  prompt: string;
  responseJsonSchema: Record<string, unknown>;
  /**
   * DEC-259: false for a model that has a lighter fallback: a refusal for quota comes back at once, so that the page
   * tells the reader and asks again with the lighter model instead of waiting for the retries.
   */
  retriesOnQuota?: boolean;
  /** DEC-379: true for a call that a reader waits for: a late call is started again beside itself. */
  isHedged?: boolean;
};

/** Why a call failed. */
export type GenerationCause = 'timeout' | 'error' | 'quota' | 'refused';

export type GenerationResult =
  { text: string } | { failure: 'quota' | 'unavailable'; cause?: GenerationCause };

const TIMEOUT_MILLISECONDS = 30_000;
// About 6,000 characters of French: the longest answer that CHAT-06 accepts, so that a run-on answer stops early.
const MAX_OUTPUT_TOKENS = 4000;
// DEC-255: the shared capacity of the EU endpoint refuses a burst for a few seconds; an immediate retry met the same
// refusal (twice on 2026-11-23 and 2026-11-24). A refused call isn't billed, so it waits, then tries again.
const QUOTA_PAUSES_MILLISECONDS = [2000, 5000];
// DEC-379: nine answers in ten are written in less than 3 seconds, and a call that hangs lasts up to 28.
const HEDGE_PAUSES_MILLISECONDS = [4000, 10_000];

let client: GoogleGenAI | undefined;

export async function generateJson(request: GenerationRequest): Promise<GenerationResult> {
  const first = request.isHedged
    ? await hedgedCalls<{ text: string }, FailedAttempt>(
        signal => generateOnce(request, signal),
        HEDGE_PAUSES_MILLISECONDS,
      )
    : await generateOnce(request);
  if (!('failure' in first)) return first;
  if (!first.transient) return { failure: first.failure, cause: first.cause };
  if (first.cause === 'quota' && request.retriesOnQuota === false) {
    return { failure: first.failure, cause: first.cause };
  }
  if (first.cause !== 'quota') {
    // The hedged calls have already tried again.
    if (request.isHedged) return { failure: first.failure, cause: first.cause };
    const second = await generateOnce(request);
    return 'failure' in second ? { failure: second.failure, cause: second.cause } : second;
  }
  let last: Attempt = first;
  for (const pause of QUOTA_PAUSES_MILLISECONDS) {
    await new Promise(resolve => setTimeout(resolve, pause));
    last = await generateOnce(request);
    if (!('failure' in last) || last.cause !== 'quota') break;
  }
  return 'failure' in last ? { failure: last.failure, cause: last.cause } : last;
}

type FailedAttempt = {
  failure: 'quota' | 'unavailable';
  transient: boolean;
  cause: GenerationCause;
};
type Attempt = FailedAttempt | { text: string };

async function generateOnce(request: GenerationRequest, signal?: AbortSignal): Promise<Attempt> {
  client ??= new GoogleGenAI({
    vertexai: true,
    project: settings.project,
    location: settings.chatModelLocation,
  });
  try {
    const response = await client.models.generateContent({
      model: request.model ?? settings.chatModel,
      contents: [{ role: 'user', parts: [{ text: request.prompt }] }],
      config: {
        systemInstruction: request.systemInstruction,
        responseMimeType: 'application/json',
        responseJsonSchema: request.responseJsonSchema,
        temperature: 0.2,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        // The chat formats an answer from the retrieved knowledge: thinking adds no quality, only seconds.
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        httpOptions: { timeout: TIMEOUT_MILLISECONDS },
        ...(signal && { abortSignal: signal }),
      },
    });
    const finishReason = response.candidates?.[0]?.finishReason;
    const text = response.text;
    if (text && finishReason === FinishReason.STOP) return { text };
    // LOG-05: the reason only, never the prompt or the answer.
    logger.warn('Model answer refused', { finishReason: finishReason ?? 'none' });
    return { failure: 'unavailable', transient: false, cause: 'refused' };
  } catch (error) {
    const status = error instanceof ApiError ? error.status : undefined;
    const isTimeout =
      error instanceof Error && /abort|timeout/i.test(`${error.name} ${error.message}`);
    // DEC-379: a call aborted because another one answered isn't a failure.
    if (!signal?.aborted) {
      logger.warn('Model call failed', { status: status ?? 'none', isTimeout });
    }
    if (status === 429) return { failure: 'quota', transient: true, cause: 'quota' };
    // A retry after a timeout would make the reader wait twice as long.
    const isTransient = !isTimeout && (status === undefined || status >= 500);
    return {
      failure: 'unavailable',
      transient: isTransient,
      cause: isTimeout ? 'timeout' : 'error',
    };
  }
}
