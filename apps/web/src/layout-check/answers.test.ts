/** CHECK-01 to CHECK-04, DEC-418: the questions, the choices, and the result. */
import { describe, expect, it } from 'vitest';
import {
  hasOneAnswer,
  nextUnanswered,
  pointsOf,
  questionsFor,
  resultOf,
  toggled,
  type Answers,
} from './answers';
import { FIX_POINTS, isPoint } from './fix-points';
import { NONE, QUESTIONS, UNSURE, type Question, type QuestionCode } from './questions';

function question(code: QuestionCode): Question {
  const found = QUESTIONS.find(item => item.code === code);
  if (!found) throw new Error(code);
  return found;
}

/** A good answer to every question. */
const GOOD: Answers = Object.fromEntries(
  QUESTIONS.map(({ code, choices }) => [code, choices.slice(0, 1)]),
);

describe('the questions (CHECK-01)', () => {
  it('are 15 for everyone, and three that open on a choice made earlier', () => {
    expect(questionsFor({})).toHaveLength(15);
    const all: Answers = { car: ['van', 'rack'], sleepers: ['three-or-more'] };
    expect(questionsFor(all)).toHaveLength(18);
    expect(questionsFor({ car: ['van'] }).map(({ code }) => code)).toContain('bulkhead');
  });

  it('use each choice once, start with a good one, and open every point of the list', () => {
    const choices = QUESTIONS.flatMap(item => [...item.choices]);
    expect(new Set(choices).size).toBe(choices.length);
    expect(QUESTIONS.filter(item => isPoint(item.choices[0] ?? ''))).toEqual([]);
    expect(new Set(choices.filter(choice => isPoint(choice)))).toEqual(
      new Set(Object.keys(FIX_POINTS)),
    );
  });

  it('take one answer when every choice goes alone', () => {
    expect(QUESTIONS.filter(item => hasOneAnswer(item)).map(({ code }) => code)).toEqual([
      'air-for-three',
      'overhead',
      'bulkhead',
    ]);
  });

  it('come one after the other until the result', () => {
    expect(nextUnanswered({})).toBe('sleepers');
    expect(nextUnanswered({ sleepers: ['three-or-more'] })).toBe('air-for-three');
    expect(nextUnanswered(GOOD)).toBeUndefined();
  });
});

describe('the choices of a question', () => {
  it('add up, and a second touch takes one away', () => {
    expect(toggled(question('weight'), ['C1'], 'C2')).toEqual(['C1', 'C2']);
    expect(toggled(question('weight'), ['C1', 'C2'], 'C1')).toEqual(['C2']);
  });

  it('clear the others when one goes alone, « Je ne sais pas » included', () => {
    expect(toggled(question('weight'), ['C1', 'C2'], 'weight-low')).toEqual(['weight-low']);
    expect(toggled(question('weight'), ['weight-low'], 'C1')).toEqual(['C1']);
    expect(toggled(question('weight'), ['C1'], UNSURE)).toEqual([UNSURE]);
    expect(toggled(question('weight'), [UNSURE], 'C1')).toEqual(['C1']);
  });

  it('clear the others with « Aucun de ces choix », on the first screen too (DEC-459)', () => {
    expect(toggled(question('weight'), ['C1', 'C2'], NONE)).toEqual([NONE]);
    expect(toggled(question('weight'), [NONE], UNSURE)).toEqual([UNSURE]);
    expect(toggled({ alone: [] }, ['van', 'rack'], NONE)).toEqual([NONE]);
    expect(toggled({ alone: [] }, [NONE], 'rack')).toEqual(['rack']);
  });

  it('CHECK-02: open the box of each point to correct, never of a good choice', () => {
    expect(pointsOf(question('bed-on-the-road'), ['A2', 'mattress-stowed', 'A1'])).toEqual([
      'A1',
      'A2',
    ]);
    expect(pointsOf(question('bed-on-the-road'), ['board-stowed'])).toEqual([]);
  });
});

describe('the result (CHECK-03)', () => {
  it('has nothing to correct when every choice is good', () => {
    const { toFix, toCheck, done } = resultOf(GOOD);
    expect([toFix, toCheck]).toEqual([[], []]);
    expect(done).toHaveLength(15);
  });

  it('puts the most serious points first, and apart what is to check', () => {
    const { toFix, toCheck, done } = resultOf({
      ...GOOD,
      weight: ['C1'],
      warmth: ['bedding', 'E4'],
      power: [UNSURE],
      bodywork: ['G1'],
    });
    expect(toFix.map(({ point }) => point)).toEqual(['E4', 'C1', 'G1']);
    expect(toCheck).toEqual(['power']);
    expect(done).toHaveLength(11);
  });

  it('leaves to check a question with none of its choices, except where nothing is missing (DEC-459)', () => {
    const { toFix, toCheck } = resultOf({ ...GOOD, air: [NONE], cooking: [NONE], car: [NONE] });
    expect([toFix, toCheck]).toEqual([[], ['air']]);
  });

  it('ignores the answer to a question that no longer concerns the reader', () => {
    expect(resultOf({ ...GOOD, bulkhead: ['B4'] }).toFix).toEqual([]);
    expect(resultOf({ ...GOOD, bulkhead: ['B4'], car: ['van'] }).toFix).toHaveLength(1);
  });
});
