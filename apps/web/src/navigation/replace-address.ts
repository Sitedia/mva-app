/**
 * Changes the address of the page without a navigation. Next.js keeps its router and its entry of the history in step
 * with a `replaceState` of a null state, but only once its own effects have run, after the ones of the page: called
 * before, it would empty the entry, and the back button would reload the page or leave the former one on the screen.
 */
export function replaceAddress(address: string): void {
  setTimeout(() => globalThis.history.replaceState(null, '', address));
}
