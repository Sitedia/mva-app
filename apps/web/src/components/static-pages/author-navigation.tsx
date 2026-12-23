/**
 * The head of the pages of the author (AUTH-01, DEC-380): « Qui suis-je ? » at the top of each of them, then one chip
 * per page, like the brands of the cars (SEO-09), the current one filled, then the title of the page, its `h1`.
 */
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Language } from '@mva/shared';
import type { ReactNode } from 'react';
import { PageHead } from '@/components/layout/page-head';
import { AUTHOR_PAGES, staticPathOf, type AuthorPage } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { authorMessagesOf } from '@/messages/author';

export function AuthorHead({
  language,
  current,
  title,
  children,
}: {
  language: Language;
  current: AuthorPage;
  /** The title of the page; none for « Qui suis-je ? », whose title is the one at the top. */
  title?: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHead title={messagesOf(language).about.title} component={title ? 'p' : 'h1'} />
      <AuthorChips language={language} current={current} />
      <Stack spacing={3} sx={{ pt: 2, alignItems: 'center', textAlign: 'center', '& p': { m: 0 } }}>
        {title && (
          <Typography variant="h2" component="h1">
            {title}
          </Typography>
        )}
        <Stack spacing={3} sx={{ color: 'text.secondary', textWrap: { sm: 'balance' } }}>
          {children}
        </Stack>
      </Stack>
    </>
  );
}

function AuthorChips({ language, current }: { language: Language; current: AuthorPage }) {
  const text = authorMessagesOf(language).navigation;
  return (
    <Stack
      component="nav"
      aria-label={text.label}
      direction="row"
      useFlexGap
      sx={{ flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}
    >
      {AUTHOR_PAGES.map(page => (
        <Chip
          key={page}
          component="a"
          href={staticPathOf(language, page)}
          clickable
          label={text[page]}
          {...(page === current
            ? { color: 'primary' as const, 'aria-current': 'page' as const }
            : { variant: 'outlined' as const })}
        />
      ))}
    </Stack>
  );
}
