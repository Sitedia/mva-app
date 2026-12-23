'use client';
/**
 * The list of the reader (GLIST-02 to GLIST-08, DEC-330): the counter, the shelves with a box to check for each item,
 * the optional items folded at the end, the observations of the reader, then « Sauvegarder » and « Recommencer ». Every change is
 * kept in the cookie `ma-liste`. The texts that the reader writes are never measured nor recorded (`ph-no-capture`).
 */
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type ReactNode } from 'react';
import { capturePostHogEvent } from '@/analytics/posthog';
import { cookieValue } from '@/announcements/announcements';
import {
  GEAR_COOKIE,
  isEmptyState,
  stateOfText,
  withReady,
  type GearState,
} from '@/gear-list/gear-state';
import type { ItemView, ShelfView } from '@/gear-list/gear-view';
import { latestGearList, saveGearList, saveGearListSoon } from '@/gear-list/save-gear-list';
import { useMessages } from '@/messages/messages-provider';
import { replaceAddress } from '@/navigation/replace-address';
import { GearListActions, SHARED_HASH } from './gear-list-actions';
import { GearProgress } from './gear-progress';
import { GearShelf } from './gear-shelf';
import { Observations } from './observations';
import { OptionalItems } from './optional-items';
import { ReceivedList } from './received-list';

export type GearListContent = {
  path: string;
  shelves: ShelfView[];
  /** The state of the cookie, rendered by the server. */
  initialState: GearState;
  /** GLIST-07: the list of the whole gear of the author at its shop. */
  kitTile: ReactNode;
};

export function GearListEditor({ path, shelves, initialState, kitTile }: GearListContent) {
  const text = useMessages().gearList;
  const [state, setState] = useState(initialState);
  // GLIST-06: the list of a shared link, when the reader already has one: they choose.
  const [received, setReceived] = useState<GearState | null>(null);

  function change(next: GearState): void {
    setState(next);
    saveGearList(next);
  }

  useEffect(() => {
    // The back button shows the page as it was first rendered, and the window may open before the cookie is written:
    // the memory of the page, then the cookie, hold the last state.
    const kept = latestGearList() ?? keptState() ?? initialState;
    setState(kept);
    const hash = globalThis.location.hash;
    capturePostHogEvent('list_opened', {
      entry: entryOf(hash, path),
      returning: !isEmptyState(kept),
    });
    const shared = sharedState(hash);
    if (!shared) return;
    // The link is read once: a reload must not ask again.
    replaceAddress(path);
    if (isEmptyState(kept)) change(shared);
    else setReceived(shared);
    // Once, when the page opens.
  }, []);

  function check(item: ItemView, isReady: boolean): void {
    if (isReady) capturePostHogEvent('list_item_checked', { code: item.code });
    change(withReady(state, item.code, isReady));
  }

  function write(notes: string): void {
    const next = { ...state, notes };
    setState(next);
    saveGearListSoon(next);
  }

  return (
    <Stack spacing={5} data-mva-section="ma-liste">
      {received && (
        <ReceivedList
          onReplace={() => {
            change({ ...received, notes: state.notes });
            setReceived(null);
          }}
          onKeep={() => setReceived(null)}
        />
      )}
      <GearProgress shelves={shelves} state={state} />
      {shelves.map(shelf => (
        <GearShelf key={shelf.code} shelf={shelf} state={state} onReady={check} />
      ))}
      <OptionalItems shelves={shelves} state={state} onReady={check} />
      <Observations notes={state.notes} onChange={write} onLeave={() => saveGearList(state)} />
      <GearListActions path={path} state={state} onReset={change} />
      {kitTile}
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {text.memory}
      </Typography>
    </Stack>
  );
}

/** The state of the cookie as the browser holds it now, or null. */
function keptState(): GearState | null {
  return stateOfText(decoded(cookieValue(document.cookie, GEAR_COOKIE)));
}

/** GLIST-06: the list that the address carries, or null. */
function sharedState(hash: string): GearState | null {
  return hash.startsWith(SHARED_HASH) ? stateOfText(decoded(hash.slice(SHARED_HASH.length))) : null;
}

function decoded(value: string | undefined): string | undefined {
  try {
    return value && decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

/** GLIST-08: how the list opened: by a shared link, in the window over a page (GLIST-09), or as a page. */
function entryOf(hash: string, path: string): 'shared-link' | 'window' | 'page' {
  if (hash.startsWith(SHARED_HASH)) return 'shared-link';
  return globalThis.location.pathname === path ? 'page' : 'window';
}
