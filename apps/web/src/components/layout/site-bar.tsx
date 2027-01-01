/**
 * The bar of every page (NAV-01, NAV-07, DEC-334): the name of the site, which leads to the home page, then two round
 * buttons, the checklist of the reader, which opens in a window (GLIST-09), and the menu (NAV-02). It stays at the top of the screen, on the
 * background of the page.
 */
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { readNavigation } from '@/backend/navigation';
import { staticPathOf } from '@/languages/language-paths';
import { contentLanguageOf, homePathOf } from '@/languages/languages';
import { requestLanguage, requestMessages } from '@/messages/request';
import { navigationEntries } from '@/navigation/groups';
import { BarLine, roundSx } from './bar-line';
import { Icon } from './icon';
import { SiteMenu } from './site-menu';

export async function SiteBar({ signedIn }: { signedIn: boolean }) {
  const messages = await requestMessages();
  const language = await requestLanguage();
  const { showrooms } = await readNavigation(contentLanguageOf(language));
  return (
    <Box
      component="header"
      className="site-bar"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 'appBar',
        bgcolor: 'background.default',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <BarLine name={messages.site.name} home={homePathOf(language)}>
        <IconButton
          href={staticPathOf(language, 'gearList')}
          aria-label={messages.gearList.title}
          aria-haspopup="dialog"
          sx={roundSx}
        >
          <Icon name="checklist" />
        </IconButton>
        <SiteMenu
          entries={navigationEntries(showrooms, language)}
          signedIn={signedIn}
          name={messages.site.name}
        />
      </BarLine>
    </Box>
  );
}
