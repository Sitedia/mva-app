/**
 * The sign-in page (`/connexion`, ACC-01, ACC-07, ACC-09): never indexed, never cached. A reader already signed in goes
 * straight to their return path, else to their account.
 */
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { GOOGLE_START, googleStartOf } from '@/account/google-return';
import { safeReturnPath } from '@/account/return-path';
import { readCaller } from '@/backend/caller';
import { getReaderQuota } from '@/backend/conversation';
import { SignInForm } from '@/components/account/sign-in-form';
import { PageHead } from '@/components/layout/page-head';
import { messages } from '@/messages/fr';
import { PATHS } from '@/navigation/paths';

export const metadata: Metadata = {
  title: messages.account.signIn,
  robots: { index: false, follow: false },
};

type Properties = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SignInPage({ searchParams }: Properties) {
  const parameters = await searchParams;
  const isSignUp = parameters['mode'] === 'inscription';
  const quota = await getReaderQuota(await readCaller());
  const back = parameters['retour'];
  if (quota.ok && quota.value.account) redirect(back ? safeReturnPath(back) : PATHS.account);
  const limit = quota.ok ? quota.value.signedInChatLimit : null;
  return (
    <Container component="main">
      <Stack spacing={5} sx={{ maxWidth: 420, mx: 'auto', pt: 5 }}>
        <PageHead title={isSignUp ? messages.account.signUpTitle : messages.account.signInTitle}>
          <p>{limit ? messages.account.gain(limit) : messages.account.gainUnknown}</p>
        </PageHead>
        <SignInForm
          returnPath={safeReturnPath(back)}
          googleStart={googleStartOf(parameters[GOOGLE_START], Date.now())}
          initialMode={isSignUp ? 'signUp' : 'signIn'}
        />
      </Stack>
    </Container>
  );
}
