'use client';
/** « Gérer les cookies », in the privacy notice (ANA-08, DEC-334): opens the settings of the cookie dialog again, to change the choice. */
import Button from '@mui/material/Button';
import { useMessages } from '@/messages/messages-provider';
import { OPEN_CONSENT_EVENT } from './consent-dialog';

export function ConsentLink() {
  const messages = useMessages();
  return (
    <Button
      variant="outlined"
      sx={{ alignSelf: 'flex-start' }}
      onClick={() => globalThis.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
    >
      {messages.footer.cookies}
    </Button>
  );
}
