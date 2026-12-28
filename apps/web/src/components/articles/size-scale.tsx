/** DEC-419: a size of a bed, its value, then its scale of three bands, the one of the car filled in. */
import Box from '@mui/material/Box';
import type { LayoutCheck, StandardLayout } from '@mva/shared';
import { checkValue } from '@/articles/bed-layouts';
import { bandsOf } from '@/articles/size-scale';
import type { Messages } from '@/messages/fr';

type SizeScaleProperties = { check: LayoutCheck; layout: StandardLayout; messages: Messages };

/** From the tightest band to the roomiest: at rest, then for the car. */
const COLORS = [
  { bgcolor: 'error.light', color: 'error.main' },
  { bgcolor: 'background.fill', color: 'text.primary' },
  { bgcolor: 'secondary.light', color: 'secondary.dark' },
] as const;
const CAR_COLORS = [
  { bgcolor: 'error.main', color: 'error.contrastText' },
  { bgcolor: 'primary.main', color: 'primary.contrastText' },
  { bgcolor: 'secondary.main', color: 'secondary.contrastText' },
] as const;

export function SizeScale({ check, layout, messages }: SizeScaleProperties) {
  return (
    <div>
      <Box sx={titleSx}>
        <span>{messages.vehicleSizes.layouts.criteria[check.criterion]}</span>
        <span>{checkValue(check, messages)}</span>
      </Box>
      <Box role="list" sx={barSx}>
        {bandsOf(check, layout, messages).map(({ size, word, isOfCar }, index) => (
          <Box
            role="listitem"
            key={size}
            aria-current={isOfCar || undefined}
            sx={{ ...bandSx, ...(isOfCar ? CAR_COLORS : COLORS)[index] }}
          >
            <Box sx={{ fontWeight: 600 }}>{size}</Box>
            {word}
          </Box>
        ))}
      </Box>
    </div>
  );
}

const titleSx = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 2,
  mb: 0.75,
  fontSize: 15,
  fontWeight: 600,
} as const;
const barSx = {
  display: 'flex',
  gap: '2px',
  borderRadius: '10px',
  overflow: 'hidden',
} as const;
const bandSx = { flex: '1 1 0', px: 1.25, py: 1, fontSize: 13, lineHeight: 1.35 } as const;
