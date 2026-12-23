/**
 * Shares the address of a page: the sharing sheet of the phone, else a copy of the link. Answers what happened, so that
 * the button says it.
 */
export async function shareLink(link: {
  title: string;
  url: string;
}): Promise<'shared' | 'copied' | 'cancelled'> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(link);
      return 'shared';
    } catch {
      // The reader closed the sheet of the sharing.
      return 'cancelled';
    }
  }
  await navigator.clipboard.writeText(link.url);
  return 'copied';
}
