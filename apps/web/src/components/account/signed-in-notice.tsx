'use client';
/** « Vous êtes connecté », a few seconds at the bottom of the page where a reader returns after a sign-in (ACC-11). */
import Snackbar from '@mui/material/Snackbar';
import { useEffect, useState } from 'react';
import { wasSignInAnnounced } from '@/account/sign-in-notice';
import { useMessages } from '@/messages/messages-provider';

export function SignedInNotice() {
  const messages = useMessages();
  const [isOpen, setOpen] = useState(false);
  useEffect(() => {
    if (wasSignInAnnounced()) setOpen(true);
  }, []);
  return (
    <Snackbar
      open={isOpen}
      autoHideDuration={4000}
      onClose={() => setOpen(false)}
      message={messages.navigation.signedIn}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    />
  );
}
