/**
 * The devices that are never measured, neither by the site nor by PostHog: the workstation (`pnpm nx run web:dev`,
 * `localhost`, its address on the local network), a device of the administrator (ANA-06), marked by the cookie `administrateur` at their sign-in, and a
 * browser driven by an agent (ANA-12, DEC-286): a page opened with `?cf=claude`, the tab that follows from it, or a
 * browser driven by an automation tool (`navigator.webdriver`).
 */

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

/** ANA-12: the campaign code with which an agent (Claude) opens the pages of the site to test them. */
export const AGENT_CAMPAIGN_CODE = 'claude';
export const AGENT_KEY = 'mva.agent';

/**
 * ANA-12: whether an agent drives this tab. The code `cf=claude` marks the tab in `sessionStorage`, since the site
 * removes the code from the address (ANA-07) and the next pages of the test no longer carry it.
 */
export function isAgentTab(search: string, storage: Storage | null, isAutomated: boolean): boolean {
  if (isAutomated) return true;
  const code = new URLSearchParams(search).get('cf')?.trim().toLowerCase();
  try {
    if (code === AGENT_CAMPAIGN_CODE) storage?.setItem(AGENT_KEY, '1');
    return storage?.getItem(AGENT_KEY) === '1' || code === AGENT_CAMPAIGN_CODE;
  } catch {
    return code === AGENT_CAMPAIGN_CODE;
  }
}

function sessionStorageOrNull(): Storage | null {
  try {
    return sessionStorage;
  } catch {
    return null;
  }
}

/**
 * The workstation of the developer. The site is served in HTTPS: a page in HTTP is the workstation, seen from a phone
 * of the local network, where `crypto.randomUUID` doesn't exist.
 */
export function isWorkstation(): boolean {
  return (
    process.env.NODE_ENV === 'development' ||
    LOCAL_HOSTS.has(location.hostname) ||
    !globalThis.isSecureContext
  );
}

/** A device of the administrator, or a tab driven by an agent: measured nowhere, even off the workstation. */
export function isAdministratorOrAgent(): boolean {
  const isAdministratorDevice = /(?:^|; )administrateur=1(?:;|$)/.test(document.cookie);
  const isAgent = isAgentTab(location.search, sessionStorageOrNull(), navigator.webdriver);
  return isAdministratorDevice || isAgent;
}

export function isExcludedDevice(): boolean {
  return isAdministratorOrAgent() || isWorkstation();
}
