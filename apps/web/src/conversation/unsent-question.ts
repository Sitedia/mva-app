/**
 * CONV-13, DEC-405: a question that the server refused because the page is older than the site (a new version was put
 * online since it was opened). The question is kept for the tab, the page is loaded again, and its first render asks it.
 * Once a minute at most: a page that stays old, from a cache, shows the refusal instead of loading again and again.
 */
import { unstable_isUnrecognizedActionError as isActionOfOlderVersion } from 'next/navigation';
import { storageOf } from '@/measure/send';

const QUESTION_KEY = 'mva.unsent-question';
const RELOAD_KEY = 'mva.unsent-question-reload';
const MINUTE = 60_000;

/** Keeps the question, and says whether it did. */
function wasQuestionKept(question: string): boolean {
  const store = storageOf('sessionStorage');
  try {
    if (!store || Date.now() - Number(store.getItem(RELOAD_KEY) ?? 0) < MINUTE) return false;
    store.setItem(QUESTION_KEY, question);
    store.setItem(RELOAD_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

/** Loads the page again when it is older than the site, and says whether it did; the page then asks the question. */
export function wasPageReloaded(error: unknown, question: string): boolean {
  if (!isActionOfOlderVersion(error) || !wasQuestionKept(question)) return false;
  location.reload();
  return true;
}

/** The question kept before the page was loaded again, read once. */
export function takeUnsentQuestion(): string | null {
  const store = storageOf('sessionStorage');
  try {
    const question = store?.getItem(QUESTION_KEY) ?? null;
    if (question !== null) store?.removeItem(QUESTION_KEY);
    return question;
  } catch {
    return null;
  }
}
