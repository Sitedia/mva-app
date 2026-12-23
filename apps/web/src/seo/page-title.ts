/**
 * SEO-02, DEC-271: the `<title>` of a page whose title comes from the corpus: with the name of the site when the whole
 * stays within what Google shows (about 60 characters), else the title alone, so that the words of the search are not cut
 * for the name of the site.
 */
import { messages, type Messages } from '@/messages/fr';

const MAX_TITLE = 60;

/** `site`: the site in the language of the page (DEC-299), French by default. */
export function pageTitle(
  title: string,
  site: Pick<Messages['site'], 'titleTemplate'> = messages.site,
): string | { absolute: string } {
  const whole = site.titleTemplate.replace('%s', () => title);
  return whole.length <= MAX_TITLE ? title : { absolute: title };
}
