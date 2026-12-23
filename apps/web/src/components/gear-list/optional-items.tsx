'use client';
/** « En option » (GLIST-02): the optional items, folded at the end of the list, with their box and their links. */
import { Fold, Folds } from '@/components/layout/fold';
import type { ShelfView } from '@/gear-list/gear-view';
import { useMessages } from '@/messages/messages-provider';
import { GearRow } from './gear-row';
import type { GearRowsProperties } from './gear-rows';

type Properties = Omit<GearRowsProperties, 'items'> & { shelves: ShelfView[] };

export function OptionalItems({ shelves, state, onReady }: Properties) {
  const text = useMessages().gearList;
  const items = shelves.flatMap(shelf => shelf.items).filter(item => !item.isDefault);
  if (items.length === 0) return null;
  return (
    <Folds>
      <Fold title={text.optionalTitle} count={items.length}>
        {items.map(item => (
          <GearRow
            key={item.code}
            item={item}
            isReady={state.ready.includes(item.code)}
            onReady={isReady => onReady(item, isReady)}
          />
        ))}
      </Fold>
    </Folds>
  );
}
