'use client';
/**
 * The cookie dialog (ANA-08): a modal over the page, the page behind it frozen, until the visitor chooses. First « Un
 * petit cookie ? », with « Continuer sans accepter » at its top, « Choisir » and « Accepter »; « Choisir » turns
 * it into « Vos préférences »: « Essentiels », always on, and « Statistiques des visites », off until the visitor turns it
 * on, « Annuler » at its top right, back to where it started, and « Valider » alone at its bottom (DEC-352: never two
 * buttons in the same place from one view to the next, nor a tap taken in the first moments of a view). PostHog starts
 * once the browser is idle, anonymous
 * until the acceptance (DEC-306), and each choice moves it to its mode at once. The
 * link « Gérer les cookies » of the footer opens the settings again. No dialog under Global Privacy Control, a refusal,
 * nor on the workstation or a device of the administrator. The text of the page stays in the HTML under it.
 * DEC-308: the server renders it in the HTML of the page, open, when the request carries no choice (`isOpenAtFirst`, the
 * cookie `mva.consent`), without a portal nor a fade, so that it shows before the JavaScript; after the hydration, a
 * choice kept in the storage only (before DEC-308) closes it and sets its cookie.
 */
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  CONSENT_LIFE_MILLISECONDS,
  readConsent,
  remainingConsentLife,
  writeConsent,
  writeConsentCookie,
} from '@/analytics/consent';
import { localStorageOrNull, startPostHog } from '@/analytics/posthog';
import { isAdministratorOrAgent } from '@/measure/device';
import { hasPrivacySignal } from '@/measure/identifiers';
import { useMessages } from '@/messages/messages-provider';

/** The event of the link « Gérer les cookies » (`ConsentLink`), which opens the settings. */
export const OPEN_CONSENT_EVENT = 'mva-open-consent';

/** The choice is kept, then PostHog moves to its mode: in full on the acceptance, anonymous on the refusal (DEC-306). */
function apply(isAccepted: boolean): void {
  writeConsent(localStorageOrNull(), { statistics: isAccepted }, Date.now());
  writeConsentCookie({ statistics: isAccepted }, CONSENT_LIFE_MILLISECONDS);
  void startPostHog();
}

/**
 * DEC-352: the taps of the first moments of a view are ignored, so that the second tap of a double tap, or a tap given
 * before the visitor has seen the new view, never chooses for them.
 */
export const VIEW_SETTLE_MILLISECONDS = 400;

/** DEC-282: defers PostHog until the browser is idle so it never competes with hydration or LCP. */
function schedulePostHogStart(): () => void {
  if (typeof globalThis.requestIdleCallback === 'function') {
    const handle = globalThis.requestIdleCallback(() => void startPostHog(), { timeout: 2000 });
    return () => globalThis.cancelIdleCallback(handle);
  }
  const timer = globalThis.setTimeout(() => void startPostHog(), 1500);
  return () => globalThis.clearTimeout(timer);
}

/** `isOpenAtFirst`: the server found no choice in the request, under no privacy signal and on no device of the administrator. */
export function ConsentDialog({ isOpenAtFirst }: { isOpenAtFirst: boolean }) {
  const text = useMessages().consent;
  const [view, setView] = useState<'closed' | 'notice' | 'settings'>(
    isOpenAtFirst ? 'notice' : 'closed',
  );
  // « Annuler » goes back to where the dialog started: the notice, or closed when « Gérer les cookies » opened it.
  const [cancelView, setCancelView] = useState<'closed' | 'notice'>('notice');
  const [isStatisticsOn, setStatisticsOn] = useState(false);
  // The time at which the current view opened (DEC-352); 0 for the view rendered by the server.
  const viewOpenedAt = useRef(0);

  function show(nextView: 'closed' | 'notice' | 'settings'): void {
    viewOpenedAt.current = Date.now();
    setView(nextView);
  }

  /** Runs the action of a button, unless its view has just opened (DEC-352). */
  function settled(action: () => void): () => void {
    return () => {
      if (Date.now() - viewOpenedAt.current < VIEW_SETTLE_MILLISECONDS) {
        return;
      }
      action();
    };
  }

  useEffect(() => {
    if (hasPrivacySignal() || isAdministratorOrAgent()) {
      // The server can't see the test of an agent (ANA-12): the dialog it rendered closes.
      setView('closed');
      return;
    }
    // On the workstation, the dialog stays, so that the developer can check it; PostHog never starts there (ANA-09).
    const cancelStart = schedulePostHogStart();
    const storage = localStorageOrNull();
    const now = Date.now();
    const consent = readConsent(storage, now);
    if (consent) {
      // A choice kept before DEC-308 has no cookie yet: it gets one for what remains of its life.
      writeConsentCookie(consent, remainingConsentLife(storage, now) ?? 0);
      setView('closed');
    } else {
      setView('notice');
    }
    function openSettings(): void {
      setStatisticsOn(readConsent(localStorageOrNull(), Date.now())?.statistics === true);
      setCancelView('closed');
      show('settings');
    }
    globalThis.addEventListener(OPEN_CONSENT_EVENT, openSettings);
    return () => {
      cancelStart();
      globalThis.removeEventListener(OPEN_CONSENT_EVENT, openSettings);
    };
  }, []);

  function choose(isAccepted: boolean): void {
    apply(isAccepted);
    setView('closed');
  }

  // No `onClose`: neither Escape nor a click on the veil closes it, the visitor chooses. MUI locks the scroll of the
  // page and keeps the focus inside; it focuses the dialog itself, so no button looks chosen in advance.
  return (
    <Dialog
      open={view !== 'closed'}
      aria-labelledby="consent-title"
      fullWidth
      maxWidth="xs"
      // DEC-308: rendered in the HTML of the server, opaque at once: a portal and a fade would wait for the JavaScript.
      disablePortal
      slotProps={{
        paper: { sx: { m: 2, width: 'calc(100% - 32px)', maxWidth: 460 } },
        transition: { appear: false },
        backdrop: { appear: false },
      }}
    >
      {view === 'notice' ? (
        // DEC-334: as tall as its text, the buttons right under it; « Continuer sans accepter » stays at the top.
        <Stack spacing={1.5} sx={{ position: 'relative', px: 3, pt: 7, pb: 3 }}>
          {/* The refusal, as visible as a link at the top of the dialog (CNIL). */}
          <Link
            component="button"
            type="button"
            underline="always"
            onClick={settled(() => choose(false))}
            sx={cornerLinkSx}
          >
            {text.continueWithoutAccepting}
          </Link>
          <Title>{text.title}</Title>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {text.text}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {text.why}
          </Typography>
          <Actions>
            <Button
              variant="outlined"
              onClick={settled(() => {
                setCancelView('notice');
                show('settings');
              })}
            >
              {text.configure}
            </Button>
            <Button variant="contained" onClick={settled(() => choose(true))}>
              {text.accept}
            </Button>
          </Actions>
        </Stack>
      ) : (
        // DEC-352: « Annuler » where « Continuer sans accepter » was, never where « Choisir » was.
        <Stack spacing={1.5} sx={{ position: 'relative', px: 3, pt: 7, pb: 3 }}>
          <Link
            component="button"
            type="button"
            underline="always"
            onClick={settled(() => show(cancelView))}
            sx={cornerLinkSx}
          >
            {text.cancel}
          </Link>
          <Title>{text.settingsTitle}</Title>
          <ConsentSwitch
            label={text.essentials}
            description={text.essentialsDescription}
            isOn
            isDisabled
          />
          <ConsentSwitch
            label={text.statistics}
            description={text.statisticsDescription}
            isOn={isStatisticsOn}
            onToggle={() => setStatisticsOn(!isStatisticsOn)}
          />
          <Actions>
            <Button variant="contained" onClick={settled(() => choose(isStatisticsOn))}>
              {text.validate}
            </Button>
          </Actions>
        </Stack>
      )}
    </Dialog>
  );
}

/** A link at the top right of the dialog: « Continuer sans accepter », then « Annuler » (DEC-352). */
const cornerLinkSx = {
  position: 'absolute',
  top: 14,
  right: 16,
  color: 'text.secondary',
  fontSize: 13,
} as const;

function Title({ children }: { children: string }) {
  return (
    <Typography variant="h2" id="consent-title" sx={{ textAlign: 'center' }}>
      {children}
    </Typography>
  );
}

/** The two buttons, side by side at the bottom of the dialog. */
function Actions({ children }: { children: ReactNode }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ pt: 2, '& > *': { flex: 1 } }}>
      {children}
    </Stack>
  );
}

function ConsentSwitch({
  label,
  description,
  isOn,
  isDisabled = false,
  onToggle,
}: {
  label: string;
  description: string;
  isOn: boolean;
  isDisabled?: boolean;
  onToggle?: () => void;
}) {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{ alignItems: 'center', py: 1.5, borderTop: 1, borderColor: 'divider' }}
    >
      <Stack spacing={0.25} sx={{ flex: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {description}
        </Typography>
      </Stack>
      <Switch
        checked={isOn}
        disabled={isDisabled}
        onChange={onToggle}
        slotProps={{ input: { 'aria-label': label } }}
      />
    </Stack>
  );
}
