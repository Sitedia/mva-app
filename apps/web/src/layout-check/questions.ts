/**
 * The questions of « Vérifier mon aménagement » (CHECK-01, DEC-418) and their choices, in their order. A choice named
 * by a code of `FIX_POINTS` (`A1`) opens the box of that point; every other choice is a good one. The texts are in
 * `messages/layout-check.<language>.ts`.
 */

/** What the reader says of their car before the first question: each opens a question of its own. */
export const CAR_CHOICES = ['van', 'rack'] as const;

/** The choice that every question offers: the point goes to « À vérifier ». */
export const UNSURE = 'unsure';

/** The choice that every step offers, the first screen included: none of the others fits (DEC-459). */
export const NONE = 'none';

/**
 * `alone`: the choices that go with no other one. `onlyWith`: the choice, made earlier, that opens the question.
 * `isFineWithout`: « Aucun de ces choix » leaves nothing to check; everywhere else, the point goes to « À vérifier ».
 */
const LIST = [
  {
    code: 'sleepers',
    choices: ['one-adult', 'two-adults', 'adults-and-child', 'three-or-more', 'I1'],
    alone: [],
    isFineWithout: true,
  },
  {
    code: 'air-for-three',
    choices: ['wide-openings', 'E9'],
    alone: ['wide-openings', 'E9'],
    onlyWith: 'three-or-more',
  },
  { code: 'bed-on-the-road', choices: ['mattress-stowed', 'board-stowed', 'A1', 'A2'], alone: [] },
  {
    code: 'heavy-loads',
    choices: ['straps', 'nothing-heavy', 'A3', 'A5'],
    alone: ['nothing-heavy'],
  },
  { code: 'overhead', choices: ['nothing-rigid', 'A4'], alone: ['nothing-rigid', 'A4'] },
  {
    code: 'bench',
    choices: ['bench-original', 'seats-removed', 'B1', 'B3'],
    alone: ['bench-original'],
  },
  {
    code: 'front-seats',
    choices: ['front-original', 'B5', 'B7', 'B9'],
    alone: ['front-original'],
  },
  { code: 'belts', choices: ['belt-for-all', 'B10', 'I2'], alone: ['belt-for-all'] },
  {
    code: 'bulkhead',
    choices: ['bulkhead-in-place', 'B4'],
    alone: ['bulkhead-in-place', 'B4'],
    onlyWith: 'van',
  },
  {
    code: 'weight',
    choices: ['weight-low', 'C1', 'C4', 'C2', 'C3', 'C5'],
    alone: ['weight-low'],
  },
  {
    code: 'view',
    choices: ['view-clear', 'view-mirrors', 'D1', 'D2', 'D3', 'D4'],
    alone: ['view-clear'],
  },
  {
    code: 'outside-load',
    choices: ['load-hides-nothing', 'D6', 'D7'],
    alone: ['load-hides-nothing'],
    onlyWith: 'rack',
  },
  {
    code: 'cooking',
    choices: ['outside', 'cold-meals', 'electric', 'E1', 'E2'],
    alone: [],
    isFineWithout: true,
  },
  {
    code: 'warmth',
    choices: ['bedding', 'fitted-heater', 'E3', 'E4', 'E5', 'F5'],
    alone: [],
    isFineWithout: true,
  },
  { code: 'air', choices: ['windows-ajar', 'roof-open', 'E8'], alone: ['E8'] },
  { code: 'carried', choices: ['none-carried', 'E6', 'E7', 'E10'], alone: ['none-carried'] },
  {
    code: 'power',
    choices: ['no-power', 'power-station', 'wired-battery', 'F1', 'F2', 'F3'],
    alone: ['no-power'],
  },
  { code: 'bodywork', choices: ['untouched', 'G1', 'G4', 'G5'], alone: ['untouched'] },
] as const;

export type QuestionCode = (typeof LIST)[number]['code'];
export type ChoiceCode =
  | (typeof LIST)[number]['choices'][number]
  | (typeof CAR_CHOICES)[number]
  | typeof NONE
  | typeof UNSURE;

export type Question = {
  code: QuestionCode;
  choices: readonly ChoiceCode[];
  alone: readonly ChoiceCode[];
  onlyWith?: ChoiceCode;
  isFineWithout?: boolean;
};

export const QUESTIONS: readonly Question[] = LIST;
