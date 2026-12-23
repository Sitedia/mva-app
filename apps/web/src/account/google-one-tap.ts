/**
 * The One Tap prompt of Google on `/connexion` (ACC-10): Google Identity Services offers the visitor to continue with
 * the Google account of their browser, in one tap, and gives its ID token of Google. Google itself spaces the prompt
 * out after the visitor closes it.
 */

const SCRIPT_URL = 'https://accounts.google.com/gsi/client';

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: { credential: string }) => void;
        auto_select: boolean;
        cancel_on_tap_outside: boolean;
        context: 'signin';
        itp_support: boolean;
        use_fedcm_for_prompt: boolean;
      }) => void;
      prompt: () => void;
      cancel: () => void;
    };
  };
};

declare global {
  var google: GoogleIdentity | undefined;
}

function closePrompt(): void {
  globalThis.google?.accounts.id.cancel();
}

/** Shows the prompt, and returns the function that closes it. Without a client ID, it shows nothing. */
export function promptGoogleOneTap(onIdToken: (idToken: string) => void): () => void {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '';
  if (!clientId) return closePrompt;

  function prompt(google: GoogleIdentity): void {
    google.accounts.id.initialize({
      client_id: clientId,
      callback: response => onIdToken(response.credential),
      auto_select: false,
      cancel_on_tap_outside: false,
      context: 'signin',
      itp_support: true,
      use_fedcm_for_prompt: true,
    });
    google.accounts.id.prompt();
  }

  if (globalThis.google) {
    prompt(globalThis.google);
    return closePrompt;
  }
  // Under the CSP of SEC-28 ('strict-dynamic'), a script added by a script of the site is allowed.
  const script = document.createElement('script');
  script.src = SCRIPT_URL;
  script.async = true;
  script.addEventListener('load', () => globalThis.google && prompt(globalThis.google));
  document.head.append(script);
  return closePrompt;
}
