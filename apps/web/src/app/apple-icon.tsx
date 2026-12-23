/**
 * The icon of the home screen of iOS, which ignores the icons of the manifest (SITE-02). iOS rounds its corners
 * itself, so the violet of the logo fills the whole square.
 */
import { ImageResponse } from 'next/og';
import { ICON_BACKGROUND, logoDataUrl } from '@/pwa/app-icons';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default async function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        background: ICON_BACKGROUND,
      }}
    >
      <img src={await logoDataUrl('logo.svg')} width={size.width} height={size.height} alt="" />
    </div>,
    size,
  );
}
