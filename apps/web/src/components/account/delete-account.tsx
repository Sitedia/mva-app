'use client';
/**
 * « Supprimer mon compte » (ACC-05), after a confirmation where the reader writes the address of the account. Folded
 * in an accordion of MUI (DEC-334); the form posts to its Server Action.
 */
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useActionState } from 'react';
import { deleteAccount } from '@/account/actions';
import { PlainAccordion } from '@/components/layout/plain-accordion';
import { messages } from '@/messages/fr';

const text = messages.account;

export function DeleteAccount({ email }: { email: string }) {
  const [state, action, isPending] = useActionState(deleteAccount, { mismatch: false });
  return (
    <PlainAccordion title={text.deleteTitle}>
      <Stack component="form" action={action} spacing={1.5}>
        <Typography component="label" htmlFor="confirm-email" variant="body2">
          {text.deleteText(email)}
        </Typography>
        <TextField id="confirm-email" name="email" type="email" autoComplete="off" required />
        {state.mismatch && (
          <Alert severity="warning" role="alert">
            {text.deleteMismatch}
          </Alert>
        )}
        <Button type="submit" variant="outlined" disabled={isPending}>
          {text.deleteConfirm}
        </Button>
      </Stack>
    </PlainAccordion>
  );
}
