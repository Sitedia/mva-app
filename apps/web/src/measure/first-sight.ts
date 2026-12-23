/**
 * Calls `onSeen` once, the first time the tab is visible: at once when it is, else when the reader comes to it (ANA-03).
 * Answers the function that gives up the wait, for a page left before it was ever seen.
 */
export function onFirstSight(onSeen: () => void): () => void {
  if (document.visibilityState === 'visible') {
    onSeen();
    return () => {
      // Nothing to give up.
    };
  }
  const stop = () => document.removeEventListener('visibilitychange', onChange);
  const onChange = () => {
    if (document.visibilityState !== 'visible') return;
    stop();
    onSeen();
  };
  document.addEventListener('visibilitychange', onChange);
  return stop;
}
