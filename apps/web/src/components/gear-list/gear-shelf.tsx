'use client';
/** A shelf of « Ma liste » (GLIST-02): its name, and its items, without the optional ones. */
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ShelfView } from '@/gear-list/gear-view';
import { GearRows, type GearRowsProperties } from './gear-rows';

type Properties = Omit<GearRowsProperties, 'items'> & { shelf: ShelfView };

export function GearShelf({ shelf, ...rows }: Properties) {
  const items = shelf.items.filter(item => item.isDefault);
  if (items.length === 0) return null;
  return (
    <Box component="section" id={shelf.code} aria-labelledby={`rayon-${shelf.code}`}>
      <Typography component="h2" id={`rayon-${shelf.code}`} sx={{ fontSize: 17 }}>
        {shelf.label}
      </Typography>
      <GearRows items={items} {...rows} />
    </Box>
  );
}
