'use client';

/**
 * The contact form (CONT-01, DEC-380): its subject comes from the address (CONT-02), and its message from a question to
 * Léo that stayed unanswered (CONT-05). Posts to `/contact/envoi` (relayed to `send-contact`), masks every
 * input from PostHog session recording (`ph-no-capture`), and records the `contact_sent` product event on success.
 */
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { CONTACT_SUBJECTS, type ContactSubject, type Language } from '@mva/shared';
import { type FormEvent, useEffect, useState } from 'react';
import { capturePostHogEvent } from '@/analytics/posthog';
import type { AuthorMessages } from '@/messages/author.fr';
import { QUESTION_KEY, subjectOf } from '@/navigation/contact-path';

export function ContactForm({
  language,
  labels,
}: {
  language: Language;
  labels: AuthorMessages['contact'];
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [subject, setSubject] = useState<ContactSubject | ''>('');
  const [hasConsented, setConsented] = useState(false);
  const [status, setStatus] = useState<
    'idle' | 'sending' | 'sent' | 'invalid' | 'rateLimited' | 'error'
  >('idle');

  // The page is the same for every subject: the browser reads the address and the question kept by the tab.
  useEffect(() => {
    setSubject(subjectOf(location.search));
    const question = takeQuestion();
    if (question) setMessage(question);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const trimmedMessage = message.trim();
    if (trimmedMessage.length < 10 || trimmedMessage.length > 5000) {
      setStatus('invalid');
      return;
    }
    setStatus('sending');
    try {
      const response = await fetch('/contact/envoi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          name: name.trim(),
          email: email.trim(),
          message: trimmedMessage,
          language,
          website,
        }),
      });
      if (response.ok) {
        setSubject('');
        setName('');
        setEmail('');
        setMessage('');
        setWebsite('');
        setConsented(false);
        setStatus('sent');
        capturePostHogEvent('contact_sent', { language, subject });
        return;
      }
      if (response.status === 429) {
        setStatus('rateLimited');
        return;
      }
      if (response.status === 400) {
        setStatus('invalid');
        return;
      }
      setStatus('error');
    } catch {
      setStatus('error');
    }
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      className="ph-no-capture"
      sx={{ pt: 1 }}
      noValidate={false}
    >
      <Stack spacing={2}>
        {/* Hidden honeypot field: visually off-screen and out of tab order. */}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            left: '-9999px',
            width: 1,
            height: 1,
            overflow: 'hidden',
          }}
        >
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={event => setWebsite(event.target.value)}
          />
        </Box>

        <TextField
          select
          label={labels.subjectLabel}
          name="subject"
          required
          value={subject}
          onChange={event => setSubject(event.target.value as ContactSubject | '')}
          disabled={status === 'sending'}
          slotProps={{ select: { native: true } }}
          fullWidth
        >
          {/* Empty, the field shows its label; once a subject is chosen, no way back to an empty one. */}
          <option value="" disabled hidden />
          {CONTACT_SUBJECTS.map(item => (
            <option key={item} value={item}>
              {labels.subjects[item]}
            </option>
          ))}
        </TextField>

        <TextField
          label={labels.nameLabel}
          name="name"
          autoComplete="name"
          value={name}
          onChange={event => setName(event.target.value)}
          disabled={status === 'sending'}
          slotProps={{ htmlInput: { maxLength: 120 } }}
          fullWidth
        />

        <TextField
          label={labels.emailLabel}
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={event => setEmail(event.target.value)}
          disabled={status === 'sending'}
          slotProps={{ htmlInput: { maxLength: 254 } }}
          fullWidth
        />

        <TextField
          label={labels.messageLabel}
          name="message"
          required
          multiline
          minRows={4}
          value={message}
          onChange={event => setMessage(event.target.value)}
          disabled={status === 'sending'}
          helperText={labels.messageHelper}
          slotProps={{ htmlInput: { minLength: 10, maxLength: 5000 } }}
          fullWidth
        />

        <FormControlLabel
          control={
            <Checkbox
              name="consent"
              checked={hasConsented}
              onChange={event => setConsented(event.target.checked)}
              disabled={status === 'sending'}
            />
          }
          label={labels.consent}
          required
          slotProps={{ typography: { variant: 'body2' } }}
        />

        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {labels.requiredNote}
        </Typography>

        {status === 'sent' && <Alert severity="success">{labels.sent}</Alert>}
        {status === 'invalid' && <Alert severity="warning">{labels.invalid}</Alert>}
        {status === 'rateLimited' && <Alert severity="warning">{labels.rateLimited}</Alert>}
        {status === 'error' && <Alert severity="error">{labels.error}</Alert>}

        <Box>
          <Button type="submit" variant="contained" disabled={status === 'sending'}>
            {status === 'sending' ? labels.sending : labels.submit}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
}

/** CONT-05: the question kept by « Écrire à Cédric », used once. */
function takeQuestion(): string {
  try {
    const question = sessionStorage.getItem(QUESTION_KEY) ?? '';
    sessionStorage.removeItem(QUESTION_KEY);
    return question;
  } catch {
    return '';
  }
}
