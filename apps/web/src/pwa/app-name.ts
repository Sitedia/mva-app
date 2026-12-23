/**
 * The name of the installed application (PWA-01): the name of the site in production, and a name of its own on DEV and
 * on the workstation, so that an installed copy of each is told apart on the same device.
 */
import { messages } from '@/messages/fr';
import { PRODUCTION_URL } from '@/settings/settings';

export type AppName = { name: string; shortName: string };

export function appName(siteUrl: string): AppName {
  if (siteUrl === PRODUCTION_URL) {
    return { name: messages.site.name, shortName: messages.site.shortName };
  }
  if (new URL(siteUrl).hostname === 'localhost') {
    return { name: messages.site.localName, shortName: messages.site.localName };
  }
  return { name: messages.site.devName, shortName: messages.site.devName };
}
