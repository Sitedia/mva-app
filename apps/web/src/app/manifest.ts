/**
 * The web app manifest (PWA-01), served at `/manifest.webmanifest`: installable, in French, named after the
 * environment, with the icons drawn from the logo and the screenshots of the richer installation prompt.
 */
import type { MetadataRoute } from 'next';
import { messages } from '@/messages/fr';
import { PATHS } from '@/navigation/paths';
import { APP_ICONS } from '@/pwa/app-icons';
import { appName } from '@/pwa/app-name';
import { readSettings } from '@/settings/settings';

// SITE_URL is read when the manifest is asked for, like robots.txt (SEO-01).
export const dynamic = 'force-dynamic';

const SHORTCUT_ICONS = [{ src: '/icon/shortcut', sizes: '96x96', type: 'image/png' }];

export default function manifest(): MetadataRoute.Manifest {
  const { name, shortName } = appName(readSettings().siteUrl);
  return {
    id: '/',
    name,
    short_name: shortName,
    description: messages.site.description,
    lang: 'fr',
    start_url: PATHS.home,
    scope: '/',
    display: 'standalone',
    // The light scheme: the splash screen shows before the page can read the scheme of the visitor.
    background_color: '#fcfcfc',
    categories: ['lifestyle', 'travel'],
    icons: Object.entries(APP_ICONS).map(([id, icon]) => ({
      src: `/icon/${id}`,
      sizes: `${icon.size}x${icon.size}`,
      type: 'image/png',
      purpose: icon.maskable ? 'maskable' : 'any',
    })),
    // Captures of the site, in public/screenshots: one wide for the desktop, the others for the phone.
    screenshots: [
      {
        src: '/screenshots/home-narrow.webp',
        sizes: '1080x1920',
        type: 'image/webp',
        label: messages.site.homeTitle,
      },
      {
        src: '/screenshots/article-narrow.webp',
        sizes: '1080x1920',
        type: 'image/webp',
        label: messages.navigation.guides,
      },
      {
        src: '/screenshots/home-wide.webp',
        sizes: '1280x800',
        type: 'image/webp',
        form_factor: 'wide',
        label: messages.site.homeTitle,
      },
    ],
    shortcuts: [
      { name: messages.navigation.roadtrips, url: PATHS.roadtrips, icons: SHORTCUT_ICONS },
      { name: messages.navigation.gear, url: PATHS.gear, icons: SHORTCUT_ICONS },
    ],
  };
}
