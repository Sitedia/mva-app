/**
 * The account page (`/compte`, ACC-02, ACC-05, ACC-07, ANS-09): the address and its state, the questions left today,
 * the questions asked and the answers saved, the sign-out, and the deletion of the account. Never indexed, never
 * cached.
 */
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { signOut } from '@/account/actions';
import { listReaderAnswers } from '@/backend/answers';
import { readCaller } from '@/backend/caller';
import { getReaderQuota } from '@/backend/conversation';
import { DeleteAccount } from '@/components/account/delete-account';
import { messages } from '@/messages/fr';
import { PATHS } from '@/navigation/paths';
import { frenchDate } from '@/text/dates';
import { PageHead } from '@/components/layout/page-head';

export const metadata: Metadata = {
  title: messages.account.title,
  robots: { index: false, follow: false },
};

const text = messages.account;

export default async function AccountPage() {
  const caller = await readCaller();
  const quota = await getReaderQuota(caller);
  const account = quota.ok ? quota.value.account : null;
  if (!account || !quota.ok) redirect(`${PATHS.signIn}?retour=${PATHS.account}`);
  const { chat } = quota.value;
  const answers = await listReaderAnswers(caller);
  return (
    <Container component="main">
      <Stack spacing={6} sx={{ maxWidth: 620, mx: 'auto', pt: 5 }}>
        <PageHead title={text.title} />
        <Stack spacing={2}>
          <Typography>
            {text.signedInAs} <strong>{account.email}</strong>
          </Typography>
          <Alert severity={account.emailVerified ? 'success' : 'warning'}>
            {account.emailVerified ? text.verified : text.unverified}
          </Alert>
          <Typography>{text.questionsLeft(chat.remaining, chat.limit)}</Typography>
          <form action={signOut}>
            <Button type="submit" variant="contained">
              {text.signOut}
            </Button>
          </form>
          <DeleteAccount email={account.email} />
        </Stack>
        {/* ANA-02: the questions and the answers of the reader never reach the recordings. */}
        <Stack component="section" aria-labelledby="answers" spacing={1.5}>
          <Typography variant="h2" id="answers">
            {text.answersTitle}
          </Typography>
          {answers.ok && answers.value.items.length > 0 ? (
            <Stack
              component="ul"
              divider={<Divider component="li" />}
              sx={{ m: 0, p: 0, listStyle: 'none' }}
            >
              {answers.value.items.map(item => (
                <Stack component="li" key={item.id} spacing={0.25} sx={{ py: 1.25 }}>
                  {/* DEC-292: the page of an answer left the site: the question asked, as a reminder. */}
                  <Typography>{item.title || item.question}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {text.answerDate(frenchDate(item.createdAt.slice(0, 10)))}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          ) : (
            <Typography>{text.noAnswer}</Typography>
          )}
        </Stack>
      </Stack>
    </Container>
  );
}
