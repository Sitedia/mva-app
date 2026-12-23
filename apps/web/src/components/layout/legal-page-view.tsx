/**
 * A legal page (SITE-03, SITE-04): its title, the date of its last change, and its text; `before`, what comes before the
 * text (the notice of a translation, DEC-299).
 */
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { MarkdownContent } from '@/components/articles/markdown-content';
import type { LegalPage } from '@/messages/legal.fr';
import { PageHead } from './page-head';

export function LegalPageView({
  page,
  before,
  children,
}: {
  page: LegalPage;
  before?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Container component="main">
      <Stack spacing={3} sx={{ width: '100%', maxWidth: 620, mx: 'auto', pt: 5 }}>
        <PageHead title={page.title}>
          <Typography variant="body2">{page.updated}</Typography>
        </PageHead>
        {before}
        <MarkdownContent text={page.body} />
        {children}
      </Stack>
    </Container>
  );
}
