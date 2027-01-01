/**
 * The profiles of the site (DEC-356, DEC-369, DEC-398), each a link that opens the profile in a new tab: buttons with
 * the name of the network at the foot of every page and on « Qui suis-je ? »,
 * and wide icons in the menu. Never in the bar of the pages nor in a text, so that the reader isn't sent off the site
 * while reading.
 */
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import { PROFILES } from '@/seo/profiles';

type Profile = (typeof PROFILES)[number];

export function SocialLinks({ label }: { label: string }) {
  return (
    <Stack direction="row" role="group" aria-label={label} sx={rowSx}>
      {PROFILES.map(profile => (
        <Button
          key={profile.name}
          {...linkOf(profile)}
          variant="outlined"
          color="inherit"
          startIcon={<ProfileIcon profile={profile} />}
          sx={{
            minHeight: 46,
            px: 2.25,
            bgcolor: 'background.paper',
            '&&': { borderColor: 'divider' },
            color: 'text.primary',
            fontSize: 15,
            transition: 'background-color 180ms ease, border-color 180ms ease',
            '@media (hover: hover) and (pointer: fine)': {
              '&:hover': { bgcolor: 'background.fill', borderColor: 'text.secondary' },
            },
          }}
        >
          {profile.name}
        </Button>
      ))}
    </Stack>
  );
}

/** The icons alone, where the names have no room (the menu). */
export function SocialIcons({ label }: { label: string }) {
  return (
    <Stack direction="row" role="group" aria-label={label} sx={{ ml: -1 }}>
      {PROFILES.map(profile => (
        <IconButton
          key={profile.name}
          {...linkOf(profile)}
          aria-label={profile.name}
          title={profile.name}
          sx={{ width: 48, height: 48, color: 'inherit' }}
        >
          <ProfileIcon profile={profile} />
        </IconButton>
      ))}
    </Stack>
  );
}

function ProfileIcon({ profile }: { profile: Profile }) {
  return (
    <SvgIcon sx={{ '&&': { fontSize: 28 } }}>
      <path d={profile.shape} />
    </SvgIcon>
  );
}

function linkOf(profile: Profile) {
  return {
    href: profile.url,
    target: '_blank',
    rel: 'me noopener noreferrer',
    'data-mva-social': profile.name,
  };
}

const rowSx = { flexWrap: 'wrap', justifyContent: 'center', gap: 1.5 } as const;
