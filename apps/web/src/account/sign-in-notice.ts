/**
 * « Vous êtes connecté » on the page where a reader returns after a sign-in (ACC-11): a mark of the tab, written just
 * before the navigation, and read once.
 */
const KEY = 'mva.signed-in';

export function announceSignIn(): void {
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    // Without the storage, only the message is lost.
  }
}

export function wasSignInAnnounced(): boolean {
  try {
    const isAnnounced = sessionStorage.getItem(KEY) === '1';
    if (isAnnounced) sessionStorage.removeItem(KEY);
    return isAnnounced;
  } catch {
    return false;
  }
}
