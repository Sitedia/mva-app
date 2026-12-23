'use client';
/**
 * The choice of the visitor on the measure of the audience (SITE-04, ANA-05), at the end of `/confidentialite`: « Ne
 * pas mesurer mes visites », or « Reprendre la mesure » once refused. The signal Global Privacy Control of the browser
 * is a refusal that no button lifts. The anonymous count of PostHog follows the choice at once (DEC-306). The state is read after the render: the HTML of the server shows the button of a
 * measured visitor.
 */
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { startPostHog } from '@/analytics/posthog';
import { hasPrivacySignal, isMeasureRefused, setMeasureRefused } from '@/measure/identifiers';
import { storageOf } from '@/measure/send';
import { useMessages } from '@/messages/messages-provider';

type State = 'measured' | 'refused' | 'privacy-signal';

function readState(): State {
  if (hasPrivacySignal()) return 'privacy-signal';
  return isMeasureRefused(storageOf('localStorage'), false) ? 'refused' : 'measured';
}

export function MeasureChoice() {
  const messages = useMessages();
  const [state, setState] = useState<State>('measured');

  useEffect(() => setState(readState()), []);

  if (state === 'privacy-signal') {
    return <Typography role="status">{messages.measure.privacySignal}</Typography>;
  }
  const isRefused = state === 'refused';

  function toggle(): void {
    setMeasureRefused(storageOf('localStorage'), !isRefused);
    setState(readState());
    // DEC-306: the anonymous count of PostHog follows the measure of the site.
    void startPostHog();
  }

  return (
    <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <Typography role="status">
        {isRefused ? messages.measure.refused : messages.measure.measured}
      </Typography>
      <Button variant="outlined" onClick={toggle}>
        {isRefused ? messages.measure.resume : messages.measure.refuse}
      </Button>
    </Stack>
  );
}
