/**
 * The page 404 (ERR-01, PAGE-01), never indexed.
 */
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import type { Metadata } from 'next';
import { PageHead } from '@/components/layout/page-head';
import { staticPathOf } from '@/languages/language-paths';
import { requestLanguage, requestMessages } from '@/messages/request';

export async function generateMetadata(): Promise<Metadata> {
  const messages = await requestMessages();
  return { title: messages.errors.notFoundTitle, robots: { index: false } };
}

export default async function NotFound() {
  const messages = await requestMessages();
  const sheets = staticPathOf(await requestLanguage(), 'sheets');
  return (
    <Container component="main">
      <Stack spacing={5} sx={{ maxWidth: 620, mx: 'auto', pt: 5 }}>
        <PageHead title={messages.errors.notFoundTitle}>
          <p>{messages.errors.notFoundText}</p>
        </PageHead>
        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button variant="contained" href={sheets}>
            {messages.navigation.guides}
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
}
