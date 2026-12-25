/**
 * DEC-373, DEC-387, DEC-389, DEC-400: the drawing of a setup of the bed (`bed-drawings.ts`), an image at its own
 * address, and its caption.
 */
import Box from '@mui/material/Box';
import type { BedLayout } from '@mva/shared';
import { drawingSize, type Drawing } from '@/articles/bed-drawings';
import { drawingText, sizeText } from '@/articles/vehicle-sizes';
import type { Messages } from '@/messages/fr';

type Properties = {
  layout: BedLayout;
  drawing: Drawing;
  /** The name of the car, and the address of its drawing. */
  car: string;
  path: string;
  messages: Messages;
};

export function VehicleDrawing({ layout, drawing, car, path, messages }: Properties) {
  const text = messages.vehicleSizes;
  const cell = { min: drawing.length, max: drawing.length };
  const length = sizeText(cell, 'bedLength', messages.site.locale, text.range);
  return (
    <Box component="figure" sx={{ m: 0 }}>
      <Box
        component="img"
        src={path}
        alt={`${car}. ${drawingText(layout, length, text)}`}
        {...drawingSize(drawing)}
        loading="lazy"
        sx={{ display: 'block', width: '100%', maxWidth: 480, height: 'auto', borderRadius: 1 }}
      />
      <Box component="figcaption" sx={{ mt: 1, fontSize: 13, color: 'text.secondary' }}>
        {layout.setup === 'pont' && `${text.withBridge} `}
        {layout.setup === 'banquette' && `${text.withoutBridge} `}
        {text.caption}
      </Box>
    </Box>
  );
}
