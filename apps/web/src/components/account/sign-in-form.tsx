'use client';
/**
 * The form of `/connexion` (ACC-01, ACC-02, ACC-09, ACC-10): the One Tap prompt of Google, « Continuer avec Google »
 * first, then the email address and the password, to sign in or to create an account. A sign-in becomes the cookie
 * `__session` on the server, then the browser signs out of the SDK, so that no token stays readable by a script of the
 * page (ACC-03). From the click to the page of return, a panel that says the step takes the place of the form, and a
 * sign-in that comes to nothing always says so (ACC-11, DEC-371).
 */
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  getRedirectResult,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type UserCredential,
} from 'firebase/auth';
import { openSession } from '@/account/actions';
import { isWorkstation, readerAuth } from '@/account/firebase-client';
import { promptGoogleOneTap } from '@/account/google-one-tap';
import { addressWithGoogleStart } from '@/account/google-return';
import { announceSignIn } from '@/account/sign-in-notice';
import { capturePostHogEvent, stopPostHog } from '@/analytics/posthog';
import { isExcludedDevice } from '@/measure/device';
import { messages } from '@/messages/fr';
import { PATHS } from '@/navigation/paths';

type Mode = 'signIn' | 'signUp';
type Step = keyof typeof messages.account.waiting;
/** A sign-in under way; `isUserTurn`: the visitor chooses their account in the window of Google. */
type Waiting = { step: Step; isUserTurn: boolean };

const text = messages.account;
const SLOW_MILLISECONDS = 15_000;
/** A wide screen with a mouse: the page stays there, behind the window of Google (ACC-06). */
const DESKTOP = '(min-width: 900px) and (pointer: fine)';
const CLOSED_BY_VISITOR = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request']);

function errorText(code: string): string {
  const errors: Record<string, string> = text.errors;
  return errors[code] ?? text.errors.other;
}

function codeOf(error: unknown): string {
  return typeof error === 'object' && error && 'code' in error ? String(error.code) : 'other';
}

/** Writes the start of the sign-in with Google in the address, or takes it out of it, without a navigation. */
function markGoogleStart(start: number | null): void {
  const { pathname, search } = globalThis.location;
  globalThis.history.replaceState(null, '', addressWithGoogleStart(pathname, search, start));
}

type Properties = {
  returnPath: string;
  initialMode: Mode;
  /** The start of the sign-in with Google that the visitor comes back from (ACC-06), or null. */
  googleStart: number | null;
};

export function SignInForm({ returnPath, initialMode, googleStart }: Properties) {
  type Method = 'google' | 'one_tap' | 'password';
  type Attempt = { method: Method; startedAt: number };
  const [mode, setMode] = useState<Mode>(initialMode);
  const [waiting, setWaiting] = useState<Waiting | null>(
    googleStart === null ? null : { step: 'google', isUserTurn: false },
  );
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [googleNotice, setGoogleNotice] = useState('');
  // The sign-in under way; a result that comes after the visitor gave it up is dropped.
  const attempt = useRef<Attempt | null>(null);

  // ACC-06: the sign-in with Google comes back here, by a redirection.
  useEffect(() => {
    const returning: Attempt | null =
      googleStart === null ? null : { method: 'google', startedAt: googleStart };
    attempt.current = returning;
    if (returning) markGoogleStart(null);
    void (async () => {
      try {
        const result = await getRedirectResult(readerAuth());
        if (result) await finish(result, returning);
        else if (returning && attempt.current === returning) abandon('account_chooser');
      } catch (redirectError) {
        fail(redirectError, returning);
      }
    })();
  }, []);

  // The back button may restore the page as it was left, on its way to Google.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted || !attempt.current) return;
      markGoogleStart(null);
      abandon('account_chooser');
    };
    globalThis.addEventListener('pageshow', onShow);
    return () => globalThis.removeEventListener('pageshow', onShow);
  }, []);

  // ACC-10: Google offers its account of the browser; Firebase signs in with its ID token.
  useEffect(() => promptGoogleOneTap(idToken => void oneTap(idToken)), []);

  function start(method: Method, first: Waiting, isPopup?: boolean): Attempt {
    const current = { method, startedAt: Date.now() };
    attempt.current = current;
    setError('');
    setNotice('');
    setGoogleNotice('');
    setWaiting(first);
    capturePostHogEvent('sign_in_started', {
      method,
      ...(isPopup !== undefined && { mode: isPopup ? 'popup' : 'redirect' }),
    });
    return current;
  }

  function abandon(step: 'account_chooser' | 'popup_closed' | 'cancelled'): void {
    capturePostHogEvent('sign_in_abandoned', { method: attempt.current?.method ?? 'google', step });
    attempt.current = null;
    setWaiting(null);
    if (step !== 'cancelled') setGoogleNotice(text.noGoogleAccount);
  }

  function fail(cause: unknown, failed: Attempt | null): void {
    if (attempt.current !== failed) return;
    const code = codeOf(cause);
    capturePostHogEvent('sign_in_failed', { method: failed?.method ?? 'google', code });
    attempt.current = null;
    setWaiting(null);
    setError(errorText(code));
  }

  async function finish(credential: UserCredential, current: Attempt | null): Promise<void> {
    // The visitor gave this sign-in up, or started another one: its account isn't kept.
    if (attempt.current !== current) {
      await signOut(readerAuth());
      return;
    }
    const { user } = credential;
    setWaiting({ step: 'session', isUserTurn: false });
    // ACC-02: an address not yet verified receives the email again at each sign-in.
    if (!user.emailVerified) await sendEmailVerification(user);
    const result = await openSession(await user.getIdToken());
    await signOut(readerAuth());
    if (!result.ok) throw Object.assign(new Error(result.code), { code: result.code });
    // ANA-11: an activation step of the AARRR metrics, the method of the sign-in only, never the address.
    capturePostHogEvent(getAdditionalUserInfo(credential)?.isNewUser ? 'signed_up' : 'signed_in', {
      method: credential.providerId ?? 'password',
      ...(current && { duration_ms: Date.now() - current.startedAt }),
    });
    // ANA-06: the tab of the administrator, just marked by its cookie, stops PostHog at once.
    if (isExcludedDevice()) stopPostHog();
    setWaiting({ step: 'done', isUserTurn: false });
    announceSignIn();
    // One navigation, so that the page of return comes already signed in.
    globalThis.location.replace(returnPath);
  }

  async function oneTap(idToken: string): Promise<void> {
    const current = start('one_tap', { step: 'google', isUserTurn: false });
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      await finish(await signInWithCredential(readerAuth(), credential), current);
    } catch (oneTapError) {
      fail(oneTapError, current);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const current = start('password', { step: 'password', isUserTurn: false });
    try {
      const auth = readerAuth();
      const credential =
        mode === 'signUp'
          ? await createUserWithEmailAndPassword(auth, email, password)
          : await signInWithEmailAndPassword(auth, email, password);
      await finish(credential, current);
    } catch (signInError) {
      fail(signInError, current);
    }
  }

  // ACC-06: a window of Google on a computer, a redirection on a phone or when the browser blocks the window.
  async function google(): Promise<void> {
    const isPopup = isWorkstation() || globalThis.matchMedia(DESKTOP).matches;
    const current = start('google', { step: 'google', isUserTurn: isPopup }, isPopup);
    try {
      if (isPopup && (await wasPopupUsed(current))) return;
      if (attempt.current !== current) return;
      setWaiting({ step: 'google', isUserTurn: false });
      markGoogleStart(current.startedAt);
      await signInWithRedirect(readerAuth(), new GoogleAuthProvider());
    } catch (googleError) {
      markGoogleStart(null);
      fail(googleError, current);
    }
  }

  /** Signs in through the window of Google; false when the browser blocked it. */
  async function wasPopupUsed(current: Attempt): Promise<boolean> {
    try {
      await finish(await signInWithPopup(readerAuth(), new GoogleAuthProvider()), current);
    } catch (popupError) {
      const code = codeOf(popupError);
      if (code === 'auth/popup-blocked') return false;
      if (!CLOSED_BY_VISITOR.has(code)) throw popupError;
      if (attempt.current === current) abandon('popup_closed');
    }
    return true;
  }

  async function reset(email: string): Promise<void> {
    if (!email) {
      setError(text.resetNeedsEmail);
      return;
    }
    try {
      await sendPasswordResetEmail(readerAuth(), email);
    } catch {
      // The same message whether the account exists or not.
    }
    setError('');
    setNotice(text.resetSent);
  }

  return (
    <>
      {/* The region is there from the start, so that a screen reader reads each step written in it. */}
      <Box role="status" aria-live="polite">
        {waiting && <WaitingPanel waiting={waiting} onCancel={() => abandon('cancelled')} />}
      </Box>
      {/* The form stays in the page, hidden, so that a refused sign-in keeps the address typed. */}
      <Stack spacing={2.5} sx={{ display: waiting ? 'none' : 'flex' }}>
        {googleNotice && <Alert severity="info">{googleNotice}</Alert>}
        {/* ACC-09: the button of Google keeps its own colors in both schemes, as its branding guidelines ask. */}
        <Button
          variant="outlined"
          fullWidth
          startIcon={<GoogleLogo />}
          onClick={() => void google()}
          sx={{
            bgcolor: '#ffffff',
            borderColor: '#747775',
            color: '#1f1f1f',
            '&:hover': { bgcolor: '#ffffff', borderColor: '#747775' },
          }}
        >
          {text.google}
        </Button>

        <Divider sx={{ color: 'text.secondary', fontSize: 13 }}>{text.or}</Divider>

        <ToggleButtonGroup
          exclusive
          fullWidth
          value={mode}
          onChange={(_event, value: Mode | null) => value && setMode(value)}
          aria-label={text.modes}
        >
          <ToggleButton value="signIn">{text.signIn}</ToggleButton>
          <ToggleButton value="signUp">{text.signUp}</ToggleButton>
        </ToggleButtonGroup>

        <Stack component="form" spacing={2} onSubmit={event => void submit(event)}>
          <TextField
            id="email"
            name="email"
            type="email"
            label={text.email}
            autoComplete="email"
            required
          />
          <TextField
            id="password"
            name="password"
            type="password"
            label={text.password}
            autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
            required
            helperText={mode === 'signUp' ? text.passwordHint : undefined}
            slotProps={{ htmlInput: { minLength: 8 } }}
          />
          {error && (
            <Alert severity="warning" role="alert">
              {error}
            </Alert>
          )}
          {notice && (
            <Alert severity="info" role="status">
              {notice}
            </Alert>
          )}
          <Button type="submit" variant="contained" fullWidth>
            {mode === 'signUp' ? text.signUp : text.signIn}
          </Button>
        </Stack>

        <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', fontSize: 14 }}>
          <Link
            component="button"
            type="button"
            underline="always"
            onClick={() => {
              const field = document.querySelector<HTMLInputElement>('#email');
              void reset(field?.value.trim() ?? '');
            }}
          >
            {text.forgotten}
          </Link>
          <Link href={PATHS.home}>{text.withoutAccount}</Link>
        </Stack>
      </Stack>
    </>
  );
}

/**
 * ACC-11: what the sign-in is doing, in the place of the form. Only the choice of the account can be given up: once the
 * session opens, the page of return is on its way. « Réessayer » loads the page again, which goes straight to the page
 * of return when the session was opened after all.
 */
function WaitingPanel({ waiting, onCancel }: { waiting: Waiting; onCancel: () => void }) {
  const [isSlow, setSlow] = useState(false);
  const { step, isUserTurn } = waiting;
  useEffect(() => {
    setSlow(false);
    // The visitor takes the time they want in the window of Google.
    if (isUserTurn) return;
    const timer = setTimeout(() => setSlow(true), SLOW_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [step, isUserTurn]);
  return (
    <Stack spacing={2.5} sx={{ alignItems: 'center', py: 6, textAlign: 'center' }}>
      {step !== 'done' && <CircularProgress size={32} color="inherit" aria-hidden="true" />}
      <Typography>{text.waiting[step]}</Typography>
      {isSlow && (
        <>
          <Typography sx={{ color: 'text.secondary' }}>{text.slow}</Typography>
          <Button variant="outlined" onClick={() => globalThis.location.reload()}>
            {text.retry}
          </Button>
        </>
      )}
      {(step === 'google' || step === 'password') && (
        <Link component="button" type="button" onClick={onCancel} sx={{ fontSize: 14 }}>
          {text.cancel}
        </Link>
      )}
    </Stack>
  );
}

/** The multicolored « G » of Google, as its branding guidelines draw it (ACC-09). */
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
