/**
 * What the answers of the reader give (CHECK-01 to CHECK-04, DEC-418): the questions that concern them, the choices of
 * a question once one is touched, and the result. Written rules only: the same answers always give the same result.
 */
import { FIX_POINTS, isPoint, SEVERITIES, type PointCode } from './fix-points';
import {
  NONE,
  QUESTIONS,
  UNSURE,
  type ChoiceCode,
  type Question,
  type QuestionCode,
} from './questions';

/** The choices of each answered question; `car`, what the reader said of their car before the first one. */
export type Answers = Partial<Record<QuestionCode | 'car', ChoiceCode[]>>;

export type Result = {
  /** The most serious first, then in the order of the questions. */
  toFix: { question: QuestionCode; point: PointCode }[];
  toCheck: QuestionCode[];
  done: { question: QuestionCode; choices: ChoiceCode[] }[];
};

/** CHECK-01: the questions that concern the reader, the conditional ones only once the choice that opens them is made. */
export function questionsFor(answers: Answers): Question[] {
  const chosen = new Set(Object.values(answers).flat());
  return QUESTIONS.filter(({ onlyWith }) => !onlyWith || chosen.has(onlyWith));
}

/** The first question that concerns the reader and has no answer yet, or undefined when the result is ready. */
export function nextUnanswered(answers: Answers): QuestionCode | undefined {
  return questionsFor(answers).find(({ code }) => !answers[code]?.length)?.code;
}

/** A question whose every choice goes alone takes one answer. */
export function hasOneAnswer({ choices, alone }: Question): boolean {
  return choices.every(choice => alone.includes(choice));
}

/** The choices of a question once the reader touches one: a choice that goes alone clears the others. */
export function toggled(
  { alone }: Pick<Question, 'alone'>,
  chosen: ChoiceCode[],
  choice: ChoiceCode,
): ChoiceCode[] {
  if (chosen.includes(choice)) return chosen.filter(other => other !== choice);
  const isAlone = (code: ChoiceCode) => code === UNSURE || code === NONE || alone.includes(code);
  return isAlone(choice) ? [choice] : [...chosen.filter(other => !isAlone(other)), choice];
}

/** The points that the choices of a question open, in the order of the list. */
export function pointsOf({ choices }: Question, chosen: ChoiceCode[]): PointCode[] {
  return choices.filter(choice => chosen.includes(choice)).filter(choice => isPoint(choice));
}

export function resultOf(answers: Answers): Result {
  const result: Result = { toFix: [], toCheck: [], done: [] };
  for (const question of questionsFor(answers)) {
    const { code, isFineWithout = false } = question;
    const choices = answers[code] ?? [];
    const points = pointsOf(question, choices);
    result.toFix.push(...points.map(point => ({ question: code, point })));
    const isToCheck = choices.includes(UNSURE) || (choices.includes(NONE) && !isFineWithout);
    if (isToCheck) result.toCheck.push(code);
    else if (choices.length > 0 && points.length === 0)
      result.done.push({ question: code, choices });
  }
  result.toFix.sort((one, other) => rankOf(one.point) - rankOf(other.point));
  return result;
}

function rankOf(point: PointCode): number {
  return SEVERITIES.indexOf(FIX_POINTS[point].severity);
}
