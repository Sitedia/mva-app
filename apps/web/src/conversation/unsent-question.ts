/**
 * CONV-13, DEC-405: a question that the server refused because the page is older than the site (a new version was put
 * online since it was opened). The question is kept for the tab, the page is loaded again, and its first render asks it.
 * Once a minute at most: a page that stays old, from a cache, shows the refusal instead of loading again and again.
 */
const QUESTION_KEY = 'mva.unsent-question';
const RELOAD_KEY = 'mva.unsent-question-reload';
const MINUTE = 60_000;

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Keeps the question, and says whether it did, so that the page can be loaded again. */
export function wasQuestionKept(question: string, store: Store | null, now: number): boolean {
  try {
    if (!store || now - Number(store.getItem(RELOAD_KEY) ?? 0) < MINUTE) return false;
    store.setItem(QUESTION_KEY, question);
    store.setItem(RELOAD_KEY, String(now));
    return true;
  } catch {
    return false;
  }
}

/** The question kept before the page was loaded again, read once. */
export function takeUnsentQuestion(store: Store | null): string | null {
  try {
    const question = store?.getItem(QUESTION_KEY) ?? null;
    if (question !== null) store?.removeItem(QUESTION_KEY);
    return question;
  } catch {
    return null;
  }
}
