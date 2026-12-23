/**
 * The icons of the application, drawn from the logo at build time (SITE-02, PWA-01): the favicon, and the icons that
 * the manifest lists.
 */
import { ImageResponse } from 'next/og';
import {
  APP_ICONS,
  ICON_BACKGROUND,
  MASKABLE_SAFE_ZONE,
  logoDataUrl,
  type AppIconId,
} from '@/pwa/app-icons';

export function generateImageMetadata() {
  return Object.entries(APP_ICONS).map(([id, icon]) => ({
    id,
    contentType: 'image/png',
    size: { width: icon.size, height: icon.size },
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const iconId = (await id) as AppIconId;
  const icon = APP_ICONS[iconId];
  const logo = await logoDataUrl(iconId === 'tab' ? 'logo-small.svg' : 'logo.svg');
  const logoSize = icon.maskable ? icon.size * MASKABLE_SAFE_ZONE : icon.size;
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        background: icon.maskable ? ICON_BACKGROUND : 'transparent',
      }}
    >
      <img src={logo} width={logoSize} height={logoSize} alt="" />
    </div>,
    { width: icon.size, height: icon.size },
  );
}
