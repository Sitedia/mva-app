/**
 * The icons of the profiles of the site (DEC-356, DEC-369): Instagram and YouTube, each a round link that opens the profile in a new tab,
 * in the menu, the footer and « Qui suis-je ? ». Never in the bar of the pages, so that the reader isn't sent off the
 * site while reading.
 */
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import { PROFILES } from '@/seo/profiles';

export function SocialLinks({ label, size = 18 }: { label: string; size?: number }) {
  return (
    <Stack direction="row" role="group" aria-label={label} sx={{ gap: 0.5, ml: -1 }}>
      {PROFILES.map(profile => (
        <IconButton
          key={profile.name}
          href={profile.url}
          target="_blank"
          rel="me noopener noreferrer"
          aria-label={profile.name}
          title={profile.name}
          sx={{ color: 'inherit' }}
        >
          <SvgIcon sx={{ fontSize: size }}>
            <path d={profile.shape} />
          </SvgIcon>
        </IconButton>
      ))}
    </Stack>
  );
}
