'use client';
/** A line of « Ma liste » (GLIST-02): a box to check, the name, struck once checked, and an arrow to its sheet. */
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { Icon } from '@/components/layout/icon';
import type { ItemView } from '@/gear-list/gear-view';
import { useMessages } from '@/messages/messages-provider';

type Properties = { item: ItemView; isReady: boolean; onReady: (isReady: boolean) => void };

export function GearRow({ item, isReady, onReady }: Properties) {
  const text = useMessages().gearList;
  return (
    <Stack
      component="li"
      direction="row"
      data-code={item.code}
      sx={{ alignItems: 'center', minHeight: 56, borderBottom: 1, borderColor: 'divider' }}
    >
      <FormControlLabel
        sx={{ flex: 1, minWidth: 0, mr: 1 }}
        control={<Checkbox checked={isReady} onChange={event => onReady(event.target.checked)} />}
        label={item.label}
        slotProps={{
          typography: {
            sx: isReady ? { color: 'text.secondary', textDecoration: 'line-through' } : {},
          },
        }}
      />
      {item.sheet && (
        <IconButton
          href={item.sheet}
          aria-label={text.seeItem(item.label)}
          sx={{ color: 'text.secondary' }}
        >
          <Icon name="next" size={17} />
        </IconButton>
      )}
    </Stack>
  );
}
