'use client';
/** The lines of a shelf of « Ma liste » (GLIST-02). */
import Stack from '@mui/material/Stack';
import type { GearState } from '@/gear-list/gear-state';
import type { ItemView } from '@/gear-list/gear-view';
import { GearRow } from './gear-row';

export type GearRowsProperties = {
  items: ItemView[];
  state: GearState;
  onReady: (item: ItemView, isReady: boolean) => void;
};

export function GearRows({ items, state, onReady }: GearRowsProperties) {
  return (
    <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {items.map(item => (
        <GearRow
          key={item.code}
          item={item}
          isReady={state.ready.includes(item.code)}
          onReady={isReady => onReady(item, isReady)}
        />
      ))}
    </Stack>
  );
}
