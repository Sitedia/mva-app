/**
 * The icons of the installed application, drawn from the logos of `brand/` at build time (SITE-02, PWA-01).
 * `app/icon.tsx` renders them and `app/manifest.ts` lists them: a new icon is added here only.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const APP_ICONS = {
  // The icon of a browser tab (DEC-343): the logo without its small stars and its road, which blur at 16 pixels.
  tab: { size: 48, maskable: false },
  // The icon of the shortcuts of the manifest, which Chrome wants at 96 pixels.
  shortcut: { size: 96, maskable: false },
  small: { size: 192, maskable: false },
  large: { size: 512, maskable: false },
  maskable: { size: 512, maskable: true },
} as const;

export type AppIconId = keyof typeof APP_ICONS;

/** A maskable icon keeps the logo inside the zone that a launcher never crops. */
export const MASKABLE_SAFE_ZONE = 0.9;

/** The background of a maskable icon: the violet of the logo (DEC-343). */
export const ICON_BACKGROUND = '#64699a';

export async function logoDataUrl(file: 'logo.svg' | 'logo-small.svg'): Promise<string> {
  const logo = await readFile(path.join(process.cwd(), 'brand', file));
  return `data:image/svg+xml;base64,${logo.toString('base64')}`;
}
