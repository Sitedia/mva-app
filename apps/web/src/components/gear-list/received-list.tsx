'use client';
/** GLIST-06: the list of a shared link arrives on a browser that already has one: the reader keeps it or replaces it. */
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useMessages } from '@/messages/messages-provider';

export function ReceivedList({ onReplace, onKeep }: { onReplace: () => void; onKeep: () => void }) {
  const text = useMessages().gearList;
  return (
    <Alert severity="info">
      {text.received}
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mt: 1 }}>
        <Button variant="contained" onClick={onReplace}>
          {text.receivedReplace}
        </Button>
        <Button onClick={onKeep}>{text.receivedKeep}</Button>
      </Stack>
    </Alert>
  );
}
