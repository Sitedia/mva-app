'use client';
/**
 * « Sauvegarder » and « Réinitialiser » (GLIST-06). The state of the list is after the `#` of the link, which a
 * browser never sends to the site; the observations of the reader stay on their device, and the page says it.
 */
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import { capturePostHogEvent } from '@/analytics/posthog';
import { EMPTY_STATE, isEmptyState, textOfState, type GearState } from '@/gear-list/gear-state';
import { Icon } from '@/components/layout/icon';
import { useMessages } from '@/messages/messages-provider';
import { shareLink } from '@/text/share-link';

/** The start of the hash that carries a list. */
export const SHARED_HASH = '#liste=';

type Properties = { path: string; state: GearState; onReset: (state: GearState) => void };

export function GearListActions({ path, state, onReset }: Properties) {
  const text = useMessages().gearList;
  const [isCopied, setCopied] = useState(false);
  const [isAsking, setAsking] = useState(false);

  async function share(): Promise<void> {
    const shared = encodeURIComponent(textOfState({ ...state, notes: '' }));
    const url = `${globalThis.location.origin}${path}${SHARED_HASH}${shared}`;
    const outcome = await shareLink({ title: text.title, url });
    if (outcome !== 'cancelled') capturePostHogEvent('list_shared', { outcome });
    setCopied(outcome === 'copied');
  }

  function reset(): void {
    onReset(EMPTY_STATE);
    setAsking(false);
  }

  return (
    <>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button variant="outlined" startIcon={<Icon name="share" />} onClick={() => void share()}>
          {isCopied ? text.copied : text.save}
        </Button>
        <Button disabled={isEmptyState(state)} onClick={() => setAsking(true)}>
          {text.reset}
        </Button>
      </Stack>
      {isAsking && (
        <Alert severity="warning">
          {text.resetQuestion}
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mt: 1 }}>
            <Button variant="contained" onClick={reset}>
              {text.reset}
            </Button>
            <Button onClick={() => setAsking(false)}>{text.resetCancel}</Button>
          </Stack>
        </Alert>
      )}
    </>
  );
}
