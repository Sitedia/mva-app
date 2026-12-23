'use client';
/**
 * The menu of the site (NAV-02, DEC-334): a round button that opens a dialog over the whole screen, with the entries of
 * `navigation/groups.ts` in serif letters, a MUI `List` per section, apart by a `Divider`, the account last; then the
 * language, the scheme and the profiles of the site (DEC-356). A native `<dialog>`: it closes on Escape and keeps the focus inside. It stays in the page when closed, so that its links are in the HTML of
 * the server (SEO-04).
 */
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import { usePathname, useRouter } from 'next/navigation';
import { Fragment, useEffect, useRef, type MouseEvent } from 'react';
import { signInFrom } from '@/account/return-path';
import { homePathOf } from '@/languages/languages';
import { useLanguage, useMessages } from '@/messages/messages-provider';
import {
  isCurrentLink,
  menuSections,
  type NavigationEntry,
  type NavigationLink,
} from '@/navigation/groups';
import { PATHS } from '@/navigation/paths';
import { BarLine, roundSx } from './bar-line';
import { Icon } from './icon';
import { LanguageSelector } from './language-selector';
import { SchemeButton } from './scheme-button';
import { SocialLinks } from './social-links';
import { SCREEN_WIDTH } from './screen-width';

type Properties = { entries: NavigationEntry[]; signedIn: boolean; name: string };

export function SiteMenu({ entries, signedIn, name }: Properties) {
  const messages = useMessages();
  const home = homePathOf(useLanguage());
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = (): void => dialog.current?.close();
  const account = {
    label: messages.navigation.account,
    path: signedIn ? PATHS.account : PATHS.signIn,
  };
  // A navigation closes the menu, the back button of the browser included.
  useEffect(close, [pathname]);

  return (
    <>
      <IconButton
        aria-label={messages.navigation.openMenu}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        sx={roundSx}
      >
        <Icon name="menu" />
      </IconButton>
      <Box
        component="dialog"
        ref={dialog}
        data-full-screen
        aria-label={messages.navigation.label}
        sx={menuSx}
      >
        <BarLine name={name} home={home} onHome={close}>
          <IconButton aria-label={messages.navigation.closeMenu} onClick={close} sx={roundSx}>
            <Icon name="close" />
          </IconButton>
        </BarLine>
        <Container>
          <Box
            component="nav"
            aria-label={messages.navigation.label}
            sx={{ pt: { xs: 3, sm: 5.5 } }}
          >
            {[...menuSections(entries), [account]].map((links, index) => (
              <Fragment key={links[0]?.path}>
                {index > 0 && <Divider />}
                <List>
                  {links.map(link => (
                    <ListItem key={link.path} disablePadding>
                      <MenuLink link={link} pathname={pathname} onClose={close} />
                    </ListItem>
                  ))}
                </List>
              </Fragment>
            ))}
          </Box>
          <Divider />
          <Stack direction="row" sx={toolsSx}>
            <LanguageSelector />
            <SchemeButton />
            <SocialLinks label={messages.footer.followLabel} size={20} />
          </Stack>
        </Container>
      </Box>
    </>
  );
}

/**
 * DEC-264: a tap closes the menu (a navigation closes it too, but a link to the page itself changes no path); a link to
 * the very page, its query included, navigates nowhere, so that the page doesn't replay its transition.
 */
function MenuLink({
  link,
  pathname,
  onClose,
}: {
  link: NavigationLink;
  pathname: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const isCurrent = isCurrentLink(pathname, link.path);
  function follow(event: MouseEvent): void {
    if (`${globalThis.location.pathname}${globalThis.location.search}` === link.path)
      event.preventDefault();
    // ACC-07: the reader comes back to their page after the sign-in; the link in the HTML stays the bare address, so
    // that a robot doesn't find a sign-in page per page of the site.
    else if (link.path === PATHS.signIn && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      router.push(signInFrom(pathname));
    }
    onClose();
  }
  return (
    <ListItemButton
      href={link.path}
      onClick={follow}
      {...(isCurrent && { 'aria-current': 'page' })}
      sx={{ mx: -1.5, px: 1.5, borderRadius: 2 }}
    >
      <ListItemText primary={link.label} slotProps={{ primary: { sx: labelSx } }} />
    </ListItemButton>
  );
}

const menuSx = {
  position: 'fixed',
  inset: 0,
  // Over the scroll bar of the page, its own at the same place (DEC-334).
  width: SCREEN_WIDTH,
  height: '100dvh',
  maxWidth: 'none',
  maxHeight: 'none',
  m: 0,
  p: 0,
  border: 0,
  overflowY: 'scroll',
  bgcolor: 'background.default',
  color: 'text.primary',
} as const;

const labelSx = {
  typography: 'h1',
  fontSize: { xs: 20, sm: 22 },
  lineHeight: 1.3,
  letterSpacing: '-0.01em',
} as const;

const toolsSx = {
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: 4,
  rowGap: 1.5,
  pt: 3,
  pb: 6,
  fontSize: 15,
} as const;
