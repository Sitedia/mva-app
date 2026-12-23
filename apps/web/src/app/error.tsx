'use client';
/**
 * The error page (ERR-01): a generic message, without a detail of the error, and a way back. React catches the error
 * that leads here, so the page itself sends it to PostHog (ANA-13).
 */
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import { useEffect } from 'react';
import { capturePostHogError } from '@/analytics/posthog';
import { PageHead } from '@/components/layout/page-head';
import { homePathOf } from '@/languages/languages';
import { useLanguage, useMessages } from '@/messages/messages-provider';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const messages = useMessages();
  useEffect(() => capturePostHogError(error), [error]);
  return (
    <Container component="main">
      <Stack spacing={5} sx={{ maxWidth: 620, mx: 'auto', pt: 5 }}>
        <PageHead title={messages.errors.errorTitle}>
          <p>{messages.errors.errorText}</p>
        </PageHead>
        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button variant="contained" onClick={reset}>
            {messages.errors.retry}
          </Button>
          <Button variant="outlined" href={homePathOf(useLanguage())}>
            {messages.errors.home}
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
}
