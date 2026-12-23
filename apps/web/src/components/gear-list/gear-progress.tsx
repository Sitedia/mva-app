'use client';
/** The counter of « Ma liste » (GLIST-02), without the optional items, over a thin bar. */
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { GearState } from '@/gear-list/gear-state';
import type { ShelfView } from '@/gear-list/gear-view';
import { useMessages } from '@/messages/messages-provider';

export function GearProgress({ shelves, state }: { shelves: ShelfView[]; state: GearState }) {
  const text = useMessages().gearList;
  const shown = shelves.flatMap(shelf => shelf.items).filter(item => item.isDefault);
  const total = shown.length;
  const ready = shown.filter(item => state.ready.includes(item.code)).length;
  return (
    <Stack spacing={1}>
      <Typography role="status" sx={{ textAlign: 'center' }}>
        {text.count(ready, total)}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={total > 0 ? (100 * ready) / total : 0}
        aria-hidden
        sx={{ height: 2, bgcolor: 'divider' }}
      />
    </Stack>
  );
}
