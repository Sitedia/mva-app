/** DEC-415: the layouts of a vehicle sheet, and their drawings, those of the board that the author validated. */
import { createHash } from 'node:crypto';
import type { LayoutCheck, StandardLayout } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messagesOf } from '@/messages/all';
import { messages } from '@/messages/fr';
import {
  bedDrawingPaths,
  carDrawingPath,
  carDrawing,
  checkText,
  discouragedWords,
  drawnLayoutOf,
  layoutAdvantages,
  layoutAnswer,
  layoutBudget,
  layoutName,
  layoutText,
  orderedChecks,
  sharedDrawing,
  sharedDrawingOf,
  sharedDrawingPath,
  withBedSafety,
} from './bed-layouts';
import { DRAWN_LAYOUTS } from './bed-scene';
import { WARNING } from './bed-svg';
import { sideView, topView } from './bed-views';
import { volumeView } from './bed-volume';
import { discouragedLayouts, shownLayouts } from './shown-layouts';

const check = (fields: Partial<LayoutCheck>): LayoutCheck => ({
  criterion: 'length',
  status: 'possible',
  value: null,
  note: null,
  versions: [],
  minimum: null,
  sources: [],
  load: null,
  ...fields,
});
const layout = (fields: Partial<StandardLayout> = {}): StandardLayout => ({
  layout: 'deux-places-arriere',
  variant: 'pont',
  kit: null,
  budget: null,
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
      [volumeView, topView, sideView].map(view => view(name, words)).join(''),
    );
    expect(drawings.map(svg => createHash('sha256').update(svg).digest('hex').slice(0, 12)))
      .toMatchInlineSnapshot(`
        [
          "079a25a67207",
          "8a27ed37da8c",
          "029b4ef578a0",
          "ae6d5be071d6",
          "704e3d71dcda",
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
    expect(top).toContain('>1,75 m</text>');
    expect(top).toContain('>0,98 m</text>');
    expect(top).toContain('>1,25 m</text>');
    const side = carDrawing(bed, 'side', messages);
    expect(side).toContain('>0,75 m</text>');
    expect(side).toContain('>1,75 m</text>');
    const unknown = carDrawing(layout({ checks: [] }), 'side', messages);
    expect(unknown).not.toContain(' m</text>');
    expect(unknown).not.toContain('false');
    expect(carDrawing(layout({ variant: 'pack' }), 'side', messagesOf('en'))).toContain(
      '>box</text>',
    );
  });

  it('put a sign on the seat of the driver for two people only, and never write a missing piece', () => {
    const two = carDrawing(layout(), 'top', messages);
    const one = carDrawing(layout({ layout: 'une-place-arriere' }), 'top', messages);
    expect(two).toContain(WARNING);
    expect(one).not.toContain(WARNING);
    expect(two + one).not.toContain('false');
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
    const paths = bedDrawingPaths({ code: 'dacia-duster-3', vehicleSizes }, 'fr', messages);
    expect(paths.map(path => path.replace(/\?v=.*$/, ''))).toEqual([
      '/images/lit/fr/dacia-duster-3-1.svg',
      '/images/lit/fr/dacia-duster-3-3.svg',
    ]);
    const none = { code: 'dacia-duster-3', vehicleSizes: null };
    expect(bedDrawingPaths(none, 'fr', messages)).toEqual([]);
  });

  it('change their address with the bed that takes a rank, and with its sizes (DEC-434)', () => {
    const sheet = { language: 'fr', code: 'peugeot-206', messages } as const;
    const addressOf = (bed: StandardLayout) => carDrawingPath(sheet, { layout: bed, index: 0 });
    const two = addressOf(layout());
    expect(two).toMatch(/^\/images\/lit\/fr\/peugeot-206-1\.svg\?v=[\da-z]+$/);
    expect(addressOf(layout())).toBe(two);
    expect(addressOf(layout({ layout: 'une-place-arriere' }))).not.toBe(two);
    const shorter = check({ value: 1.62 });
    expect(addressOf(layout({ checks: [shorter] }))).not.toBe(two);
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
  });

  it('are shown for the beds that fit only (DEC-419)', () => {
    const tight = layout({ status: 'impossible' });
    const unknown = layout({ status: 'a-verifier' });
    expect(ranks([unknown, layout(), tight])).toEqual([1]);
    expect(ranks([unknown, tight])).toEqual([]);
    expect(ranks([unknown])).toEqual([]);
    const alone = layout({ layout: 'une-place-arriere' });
    expect(ranks([layout(), layout({ variant: 'pack' }), alone])).toEqual([2, 0, 1]);
  });

  it('say why a bed is not recommended, one card per reason (DEC-429)', () => {
    const fails = (fields: Partial<LayoutCheck>) => [check({ status: 'impossible', ...fields })];
    const low = fails({ criterion: 'headroom', value: 0.61, minimum: 0.65 });
    const beds = discouragedLayouts([
      layout(),
      layout({ status: 'impossible', checks: low }),
      layout({ layout: 'une-place-arriere', status: 'impossible', checks: low }),
      layout({
        layout: 'une-place-passager',
        status: 'impossible',
        checks: fails({ criterion: 'seat', load: 30 }),
      }),
      layout({ status: 'impossible', checks: fails({ criterion: 'bench', note: 'monobloc' }) }),
      layout({ status: 'a-verifier', checks: [check({ status: 'a-verifier' })] }),
    ]);
    expect(beds.map(({ index }) => index)).toEqual([1, 3, 4]);
    const [ceiling, seat, bench] = beds.map(bed =>
      discouragedWords(bed, { hasOther: true, messages }),
    );
    expect(ceiling?.name).toBe('À l’arrière, pour une ou deux personnes');
    expect(ceiling?.short).toBe('Plafond trop bas : environ 0,56 m au-dessus du matelas');
    expect(ceiling?.why).toContain('au moins 0,60 m');
    expect(seat?.short).toBe('Siège passager limité à 30 kg');
    // DEC-445: a mattress for one leaves a part of the bench without protection.
    expect(bench?.short).toBe('Banquette d’un seul bloc');
    expect(bench?.why).toContain('sans protection');
    expect(textOf({ criterion: 'seat', load: 30 })).toBe('Siège passager : 30 kg au plus');
    const short = discouragedLayouts([
      layout({
        status: 'impossible',
        checks: fails({ value: 1.35, note: 'estimee', minimum: 1.5 }),
      }),
    ]);
    expect(short.map(bed => discouragedWords(bed, { hasOther: false, messages }).short)).toEqual([
      'Lit trop court : environ 1,35 m',
    ]);
  });

  it('measure a bed in the same order on every sheet', () => {
    const checks = [
      check({ criterion: 'bootDepth' }),
      check({ criterion: 'bench' }),
      check({ criterion: 'headroom' }),
      check({ criterion: 'headWidth' }),
      check({}),
      check({ criterion: 'footWidth' }),
      check({ criterion: 'width', status: 'a-verifier' }),
    ];
    expect(orderedChecks(layout({ checks })).map(({ criterion }) => criterion)).toEqual([
      'length',
      'headWidth',
      'footWidth',
      'headroom',
      'bench',
      'bootDepth',
    ]);
    // DEC-431: the depth of the boot, under the sizes of every bed.
    expect(textOf({ criterion: 'bootDepth', value: 0.86 })).toBe(
      'Profondeur du coffre, banquette en place : 0,86 m',
    );
    const single = [check({ criterion: 'width', value: 0.65 }), check({})];
    expect(
      orderedChecks(layout({ checks: single })).map(({ criterion, value }) => [criterion, value]),
    ).toEqual([
      ['length', null],
      ['headWidth', 0.65],
    ]);
  });

  it('open the panel « Sécurité » of a car with a bed (DEC-423)', () => {
    const rule = { rule: 'planche', text: 'Une planche', link: null };
    const rulesOf = (...layouts: StandardLayout[]) => {
      const sizes = { configurations: [], common: null, layouts };
      return withBedSafety([rule], sizes, messages).map(warning => warning.rule);
    };
    const bridge = layout();
    const kit = layout({ variant: 'pack' });
    expect(rulesOf()).toEqual(['planche']);
    expect(rulesOf(bridge)).toEqual(['siege-conducteur-libre', 'planche']);
    expect(rulesOf(bridge, kit)).toEqual([
      'siege-conducteur-libre',
      'kit-range-avant-de-rouler',
      'planche',
    ]);
  });

  it('say what each kind of bed is good for (DEC-422)', () => {
    const { kit, onePerson, twoPeople } = messages.vehicleSizes.layouts.advantages;
    expect(layoutAdvantages(layout(), messages)).toBe(twoPeople);
    expect(layoutAdvantages(layout({ variant: 'pack' }), messages)).toBe(kit);
    for (const place of ['une-place-arriere', 'une-place-passager'] as const) {
      expect(layoutAdvantages(layout({ layout: place }), messages)).toBe(onePerson);
    }
  });

  it('say about what the bed costs, when somebody published it (DEC-425)', () => {
    const bridge = layout({ budget: { amount: 100, covers: 'pont-2' } });
    expect(layoutBudget(bridge, messages)).toBe('Budget : environ 100\u{A0}€');
    expect(layoutBudget(bridge, messagesOf('en'))).toBe('Budget: about €100');
    expect(layoutBudget(layout(), messages)).toBeNull();
  });

  it('name the kit of a maker, or who built the box (DEC-424)', () => {
    const made = layout({ variant: 'pack', kit: { name: 'Voiture', maker: 'Tchao Tchao' } });
    const built = layout({ variant: 'caisson', kit: { name: null, maker: 'H4D' }, checks: [] });
    expect(layoutName(made, messages)).toBe(
      'Deux places à l’arrière avec le kit Voiture de Tchao Tchao',
    );
    expect(layoutName(built, messages)).toBe(
      'Deux places à l’arrière avec le caisson fait maison de H4D',
    );
    expect(layoutAnswer(built, messages)).toBeNull();
    expect(layoutAdvantages(built, messages)).toBe(
      messages.vehicleSizes.layouts.advantages.homemade,
    );
  });

  it('name the bed of a kit apart from the one on a seat bridge', () => {
    expect(layoutName(layout({ variant: 'pack' }), messages)).toBe(
      'Deux places à l’arrière avec kit',
    );
  });

  it('say an estimated length as one, and never that it takes everybody (DEC-427)', () => {
    const estimated = check({ status: 'juste', value: 2, note: 'estimee' });
    expect(layoutAnswer(layout({ checks: [estimated] }), messages)).toBe(
      'Taille max : environ 2,00 m',
    );
    expect(checkText(estimated, messages)).toBe('Longueur du matelas : environ 2,00 m');
    expect(carDrawing(layout({ checks: [estimated] }), 'top', messages)).toContain('environ 2,00');
  });

  it('present a kit to try as one to build, without any size (DEC-428)', () => {
    const idea = layout({ variant: 'a-creer', status: 'juste', checks: [] });
    expect(layoutName(idea, messages)).toBe('Deux places à l’arrière, à créer vous-même');
    expect(layoutText(idea, messages)).toContain('se range entièrement dans le coffre');
    expect(layoutAnswer(idea, messages)).toBeNull();
    expect(drawnLayoutOf(idea)).toBe('caisson');
    expect(drawnLayoutOf({ ...idea, layout: 'une-place-passager' })).toBe('une-place-passager');
  });

  it('say what decides it', () => {
    expect(textOf({ status: 'juste', value: 1.5, note: 'taille' })).toBe(
      'Longueur du matelas : 1,50 m',
    );
    expect(textOf({ status: 'impossible', value: 1.16, minimum: 1.5 })).toBe(
      'Longueur du matelas : 1,16 m, il en faut 1,50 m',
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
