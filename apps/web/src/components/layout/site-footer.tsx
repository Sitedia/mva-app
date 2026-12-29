/**
 * The footer of every page (NAV-03, DEC-334), small and grey under a line: the name of the site, the sentence of the
 * Amazon Associates programme (AFF-03, DEC-204), the links of its legal pages, and the copyright, after the
 * profiles of the site in wide buttons (DEC-356, DEC-398). « Gérer les cookies » is in the privacy notice (ANA-08).
 */
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { staticPathOf } from '@/languages/language-paths';
import { requestLanguage, requestMessages } from '@/messages/request';
import { PATHS } from '@/navigation/paths';
import { SocialLinks } from './social-links';

export async function SiteFooter() {
  const language = await requestLanguage();
  const { footer: text, site } = await requestMessages();
  const links = [
    { href: PATHS.photoTerms, label: `${text.photoTerms}${text.inFrench}` },
    { href: PATHS.legal, label: `${text.legal}${text.inFrench}` },
    { href: staticPathOf(language, 'privacy'), label: text.privacy },
  ];
  return (
    // DEC-235: `site-footer` lets a page in conversation hide it (theme.css), its fixed field saying the same.
    <Box component="footer" className="site-footer" sx={{ mt: { xs: 8, sm: 12 } }}>
      <Container>
        {/* DEC-398: the profiles of the site, in wide buttons, after what there is to read; DEC-426: `footer-profiles` lets a
            page that ends on them hide these (theme.css). */}
        <Stack className="footer-profiles" spacing={2} sx={{ pb: 5, alignItems: 'center' }}>
          <Typography component="p" sx={{ fontSize: 18, fontWeight: 500 }}>
            {text.followTitle}
          </Typography>
          <SocialLinks label={text.followLabel} />
        </Stack>
        {/* DEC-333: air under the links, so that the floating button of Léo never hides the last ones. */}
        <Stack
          spacing={1.5}
          sx={{
            pt: 3,
            pb: 12.5,
            borderTop: 1,
            borderColor: 'divider',
            fontSize: 13,
            lineHeight: 1.5,
            color: 'text.secondary',
          }}
        >
          {/* The name of the site, in the size of the footer, a little bolder. */}
          <Typography variant="inherit" sx={{ fontWeight: 500 }}>
            {site.name}
          </Typography>
          <Typography variant="inherit">{text.amazonDisclosure}</Typography>
          <Stack
            component="nav"
            direction="row"
            aria-label={text.linksLabel}
            sx={{
              flexWrap: 'wrap',
              columnGap: 2.5,
              '& a': { display: 'inline-flex', alignItems: 'center', minHeight: 32 },
            }}
          >
            {links.map(link => (
              <Link key={link.href} href={link.href} underline="none">
                {link.label}
              </Link>
            ))}
          </Stack>
          <Typography variant="inherit">{text.copyright(new Date().getFullYear())}</Typography>
        </Stack>
      </Container>
    </Box>
  );
}
