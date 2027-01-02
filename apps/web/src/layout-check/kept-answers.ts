/**
 * The answers of the reader in their browser (CHECK-05, DEC-418): `mva.layout-check` in `localStorage`, with the day of
 * the last one, and nowhere else. The site never receives them, and the reader erases them in one tap.
 */
import type { Answers } from './answers';
import { CAR_CHOICES, NONE, QUESTIONS, UNSURE, type ChoiceCode } from './questions';

const KEY = 'mva.layout-check';

export type KeptAnswers = { answers: Answers; date: string };

/** The answers kept, or null without any; a question or a choice that the site no longer has is ignored. */
export function readAnswers(storage: Storage | null): KeptAnswers | null {
  const kept = parsed(read(storage));
  if (!kept || typeof kept['date'] !== 'string') return null;
  const answers = knownAnswers(kept['answers']);
  return Object.keys(answers).length > 0 ? { answers, date: kept['date'] } : null;
}

export function writeAnswers(storage: Storage | null, kept: KeptAnswers): void {
  try {
    storage?.setItem(KEY, JSON.stringify(kept));
  } catch {
    // A browser that refuses the storage still answers: only the return is lost.
  }
}

export function eraseAnswers(storage: Storage | null): void {
  storage?.removeItem(KEY);
}

function read(storage: Storage | null): string {
  return storage?.getItem(KEY) ?? '';
}

function parsed(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function knownAnswers(value: unknown): Answers {
  const answers: Answers = {};
  if (!isRecord(value)) return answers;
  const lists = [{ code: 'car' as const, choices: CAR_CHOICES }, ...QUESTIONS];
  for (const { code, choices } of lists) {
    const known: ChoiceCode[] = [...choices, NONE, UNSURE];
    const chosen = value[code];
    const kept = Array.isArray(chosen) ? known.filter(choice => chosen.includes(choice)) : [];
    if (kept.length > 0) answers[code] = kept;
  }
  return answers;
}
