/** DEC-415: the layouts of a vehicle sheet, and their drawings, those of the board that the author validated. */
import { createHash } from 'node:crypto';
import type { LayoutCheck, StandardLayout } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messagesOf } from '@/messages/all';
import { messages } from '@/messages/fr';
import {
  bedDrawingPaths,
  carDrawing,
  checkText,
  drawnLayoutOf,
  layoutAnswer,
  layoutName,
  layoutText,
  orderedChecks,
  sharedDrawing,
  sharedDrawingOf,
  sharedDrawingPath,
} from './bed-layouts';
import { DRAWN_LAYOUTS } from './bed-scene';
import { rearView, sideView, topView } from './bed-views';
import { volumeView } from './bed-volume';
import { shownLayouts } from './shown-layouts';

const check = (fields: Partial<LayoutCheck>): LayoutCheck => ({
  criterion: 'length',
  status: 'possible',
  value: null,
  note: null,
  versions: [],
  minimum: null,
  ...fields,
});
const layout = (fields: Partial<StandardLayout> = {}): StandardLayout => ({
  layout: 'deux-places-arriere',
  variant: 'pont',
  status: 'possible',
  lesson: null,
  mattresses: [],
  gear: [],
  checks: [
    check({ value: 1.75, note: 'pont' }),
    check({ criterion: 'footWidth', status: 'juste', value: 0.98 }),
  ],
  ...fields,
});
const ranks = (layouts: StandardLayout[]) => shownLayouts(layouts).map(({ index }) => index);
const textOf = (fields: Partial<LayoutCheck>) => checkText(check(fields), messages);
const words = messages.vehicleSizes.layouts.words;

describe('the drawings of the beds (DEC-415)', () => {
  it('are those of the board of the author', () => {
    const drawings = DRAWN_LAYOUTS.map(name =>
      [volumeView, topView, sideView, rearView].map(view => view(name, words)).join(''),
    );
    expect(drawings.map(svg => createHash('sha256').update(svg).digest('hex').slice(0, 12)))
      .toMatchInlineSnapshot(`
        [
          "862ccaeae9ac",
          "0a36ec322f49",
          "f4834d752ad2",
          "f12b3ed485e7",
          "24a27bf316aa",
        ]
      `);
  });

  it('write the sizes of the car on its views, and draw no line without a size', () => {
    const checks = [
      ...layout().checks,
      check({ criterion: 'headWidth', value: 1.25 }),
      check({ criterion: 'headroom', value: 0.75 }),
    ];
    const bed = layout({ checks });
    const top = carDrawing(bed, 'top', messages);
    expect(top).toContain('longueur du lit 1,75 m');
    expect(top).toContain('>0,98 m</text>');
    expect(top).toContain('>1,25 m</text>');
    expect(carDrawing(bed, 'side', messages)).toContain('>0,75 m</text>');
    expect(carDrawing(bed, 'rear', messages)).toContain('>largeur 0,98 m</text>');
    expect(carDrawing(bed, 'rear', messages)).toContain('>0,75 m</text>');
    const unknown = carDrawing(layout({ checks: [] }), 'rear', messages);
    expect(unknown).not.toContain('largeur');
    expect(unknown).not.toContain('hauteur');
    expect(carDrawing(layout({ variant: 'pack' }), 'side', messagesOf('en'))).toContain(
      '>box</text>',
    );
  });

  it('have an address in volume that every car shares, and no other', () => {
    for (const drawn of DRAWN_LAYOUTS) {
      const file = sharedDrawingPath('fr', drawn).split('/').at(-1) ?? '';
      expect(sharedDrawingOf(file)).toBe(drawn);
      expect(sharedDrawing(drawn)).toContain('<svg');
    }
    expect(sharedDrawingOf('dessin-hamac.svg')).toBeUndefined();
    expect(sharedDrawingOf('dacia-duster-3-1.svg')).toBeUndefined();
  });

  it('show the kit as a box, and the removed seats as a bare floor', () => {
    expect(drawnLayoutOf(layout())).toBe('deux-places-arriere');
    expect(drawnLayoutOf(layout({ variant: 'pack' }))).toBe('caisson');
    expect(drawnLayoutOf(layout({ variant: 'sieges-retires' }))).toBe('plancher-fourgonnette');
  });

  it('are given to the search engines for the beds that fit only', () => {
    const layouts = [layout(), layout({ status: 'impossible' }), layout({ status: 'juste' })];
    const vehicleSizes = { configurations: [], common: null, layouts };
    expect(bedDrawingPaths({ code: 'dacia-duster-3', vehicleSizes }, 'fr')).toEqual([
      '/images/lit/fr/dacia-duster-3-1.svg',
      '/images/lit/fr/dacia-duster-3-3.svg',
    ]);
    expect(bedDrawingPaths({ code: 'dacia-duster-3', vehicleSizes: null }, 'fr')).toEqual([]);
  });
});

describe('the words of a layout (DEC-415)', () => {
  it('name it, describe it, and answer with the tallest person', () => {
    expect(layoutName(layout(), messages)).toBe('Deux places à l’arrière');
    expect(layoutText(layout(), messages)).toContain('sur un pont de siège');
    expect(layoutText(layout({ variant: 'pack' }), messages)).toContain('caisson');
    expect(layoutAnswer(layout(), messages)).toBe('Taille max : 1,75 m');
    const long = check({ value: 2.41 });
    expect(layoutAnswer(layout({ checks: [long] }), messages)).toBe('Toutes les tailles');
    expect(layoutAnswer(layout({ status: 'impossible' }), messages)).toBe(
      messages.vehicleSizes.layouts.tooTight,
    );
  });

  it('are shown for the beds that fit only, or for the tight ones without any (DEC-419)', () => {
    const tight = layout({ status: 'impossible' });
    const unknown = layout({ status: 'a-verifier' });
    expect(ranks([unknown, layout(), tight])).toEqual([1]);
    expect(ranks([unknown, tight])).toEqual([1]);
    expect(ranks([unknown])).toEqual([]);
    const alone = layout({ layout: 'une-place-arriere' });
    expect(ranks([layout(), layout({ variant: 'pack' }), alone])).toEqual([2, 0, 1]);
  });

  it('measure a bed in the same order on every sheet', () => {
    const checks = [
      check({ criterion: 'bench' }),
      check({ criterion: 'headroom' }),
      check({ criterion: 'headWidth' }),
      check({}),
      check({ criterion: 'footWidth' }),
      check({ criterion: 'width', status: 'a-verifier' }),
    ];
    expect(orderedChecks(layout({ checks })).map(({ criterion }) => criterion)).toEqual([
      'length',
      'footWidth',
      'headWidth',
      'headroom',
      'bench',
    ]);
  });

  it('name the bed of a kit apart from the one on a seat bridge', () => {
    expect(layoutName(layout({ variant: 'pack' }), messages)).toBe(
      'Deux places à l’arrière avec kit',
    );
  });

  it('say what decides it', () => {
    expect(textOf({ status: 'juste', value: 1.5, note: 'taille' })).toBe('Longueur : 1,50 m');
    expect(textOf({ status: 'impossible', value: 1.16, minimum: 1.5 })).toBe(
      'Longueur : 1,16 m, il en faut 1,50 m',
    );
    expect(textOf({ criterion: 'headroom', value: 0.75, note: 'assis-courbe' })).toBe(
      'Hauteur au-dessus du lit : 0,75 m',
    );
    expect(textOf({ criterion: 'bench' })).toBe('Banquette : en deux parties');
    expect(textOf({ criterion: 'seat', note: 'version', versions: ['7 places'] })).toBe(
      'Siège passager : se met à plat, 7 places seulement',
    );
  });
});
