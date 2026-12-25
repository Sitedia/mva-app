/** DEC-400: the drawing of a bed is an image of its own, at an address of the page's language. */
import type { BedLayout } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messages } from '@/messages/fr';
import { bedDrawingPaths, bedDrawingSvg, drawingSize } from './bed-drawings';

const drawing = { length: 1.75, footWidth: 1, headWidth: 1.25, headroom: 0.75 };
const layout: BedLayout = { setup: 'pont', name: null, versions: [null], rows: [], drawing };

describe('the drawing of a bed (DEC-400)', () => {
  it('gives an address to the setups that have a drawing only', () => {
    const vehicleSizes = {
      configurations: [{ ...layout, drawing: null }, layout],
      common: null,
    };
    expect(bedDrawingPaths({ code: 'dacia-duster-3', vehicleSizes }, 'en')).toEqual([
      '/images/lit/en/dacia-duster-3-2.svg',
    ]);
    expect(bedDrawingPaths({ code: 'aeration', vehicleSizes: null }, 'fr')).toEqual([]);
  });

  it('writes the car, the setup, and the measured sizes', () => {
    const svg = bedDrawingSvg('Duster <3>', layout, drawing, messages);
    expect(svg).toContain('Duster &lt;3&gt; : Banquette rabattue et pont de siège');
    for (const size of ['1,75 m', '1,00 m', '1,25 m', '0,75 m']) expect(svg).toContain(size);
    expect(drawingSize(drawing)).toEqual({ width: 1044, height: 1232 });
  });

  it('leaves out what was not measured', () => {
    const partial = { ...drawing, headWidth: null, headroom: null };
    const svg = bedDrawingSvg('Duster 3', { ...layout, setup: 'banquette' }, partial, messages);
    expect(svg).not.toContain('Vu de côté');
    expect(svg).not.toContain('0,75 m');
    expect(svg).not.toContain('opacity="0.18"');
  });
});
