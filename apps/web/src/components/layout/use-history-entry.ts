/**
 * A window that opens over the page adds an entry to the history: the back button closes it instead of leaving the page,
 * and finds it again after a link that it led to, as a reload does.
 */
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Whether the current entry of the history is the one that the opening of this window added. */
function isEntryOf(name: string): boolean {
  return (globalThis.history.state as { window?: string } | null)?.window === name;
}

export function addEntry(name: string): void {
  if (isEntryOf(name)) return;
  globalThis.history.pushState({ ...globalThis.history.state, window: name }, '');
}

export function leaveEntry(name: string): void {
  if (isEntryOf(name)) globalThis.history.back();
}

/** `onOpenChange` keeps its identity between two renders. */
export function useHistoryEntry(name: string, onOpenChange: (isOpen: boolean) => void): void {
  const pathname = usePathname();

  useEffect(() => {
    const followHistory = (): void => onOpenChange(isEntryOf(name));
    globalThis.addEventListener('popstate', followHistory);
    return () => globalThis.removeEventListener('popstate', followHistory);
  }, [name, onOpenChange]);

  // A link followed in the window shows its page; the back button then finds the window again.
  useEffect(() => {
    onOpenChange(isEntryOf(name));
  }, [pathname, name, onOpenChange]);
}
