'use client';
/**
 * Switches between the light and the dark scheme (DS-03), in the menu: a text that names the scheme to take, after its
 * icon (the moon for the dark scheme, the sun for the light one). MUI sets
 * the attribute `data-theme` of the page and keeps the choice in the cookie `theme` (`ThemeRoot`), which the server
 * reads to render the next page in it without a flash.
 */
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import Link from '@mui/material/Link';
import { useColorScheme } from '@mui/material/styles';
import { useMessages } from '@/messages/messages-provider';

export function SchemeButton() {
  const text = useMessages().navigation;
  const { mode, setMode } = useColorScheme();
  const isDark = mode === 'dark';
  return (
    <Link
      component="button"
      type="button"
      underline="none"
      onClick={() => setMode(isDark ? 'light' : 'dark')}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, fontSize: 'inherit' }}
    >
      {isDark ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}
      {isDark ? text.lightMode : text.darkMode}
    </Link>
  );
}
