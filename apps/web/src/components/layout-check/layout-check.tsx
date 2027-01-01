'use client';
/**
 * The questions and their result (CHECK-01 to CHECK-05, DEC-418): the start, one question at a time, then the result. The
 * answers are read from the browser when the page opens, so that a returning reader finds their place, and are written
 * back at each change; they are never sent, measured nor recorded (`ph-no-capture`).
 */
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState } from 'react';
import { localStorageOrNull } from '@/analytics/posthog';
import { nextUnanswered, questionsFor, type Answers } from '@/layout-check/answers';
import { eraseAnswers, readAnswers, writeAnswers } from '@/layout-check/kept-answers';
import type { LessonPaths } from '@/layout-check/lesson-paths';
import type { ChoiceCode, QuestionCode } from '@/layout-check/questions';
import { CheckQuestion } from './check-question';
import { CheckResult } from './check-result';
import { CheckStart } from './check-start';
import { useLayoutCheckMessages } from './use-layout-check-messages';

export function LayoutCheck({ lessonPaths }: { lessonPaths: LessonPaths }) {
  type Screen = 'start' | 'result' | QuestionCode;
  const text = useLayoutCheckMessages();
  const [answers, setAnswers] = useState<Answers>({});
  const [date, setDate] = useState('');
  const [screen, setScreen] = useState<Screen>('start');
  // The question opened again from the result: its « Suivant » leads back there.
  const [isReview, setReview] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const kept = readAnswers(localStorageOrNull());
    if (!kept) return;
    setAnswers(kept.answers);
    setDate(kept.date);
    setScreen(nextUnanswered(kept.answers) ?? 'result');
  }, []);

  /** Shows a screen from its top, and gives it the focus: a screen reader reads the new question. */
  function show(next: Screen): void {
    setScreen(next);
    top.current?.focus();
  }

  function answer(code: keyof Answers, choices: ChoiceCode[]): void {
    const today = new Date().toISOString().slice(0, 10);
    const next = { ...answers, [code]: choices };
    setAnswers(next);
    setDate(today);
    writeAnswers(localStorageOrNull(), { answers: next, date: today });
  }

  function restart(): void {
    eraseAnswers(localStorageOrNull());
    setAnswers({});
    setReview(false);
    show('start');
  }

  const questions = questionsFor(answers);
  const index = questions.findIndex(({ code }) => code === screen);
  const question = questions[index];

  function goOn(): void {
    const following = isReview ? nextUnanswered(answers) : questions[index + 1]?.code;
    if (!following) setReview(false);
    show(following ?? 'result');
  }

  return (
    <Stack
      ref={top}
      tabIndex={-1}
      spacing={4}
      className="ph-no-capture"
      data-mva-section="verifier-mon-amenagement"
      sx={{ outline: 'none', scrollMarginTop: 96 }}
    >
      {screen === 'start' && (
        <CheckStart
          chosen={answers.car ?? []}
          onChange={choices => answer('car', choices)}
          onStart={() => show('sleepers')}
        />
      )}
      {question && (
        <CheckQuestion
          key={question.code}
          question={question}
          position={text.position(index + 1, questions.length)}
          chosen={answers[question.code] ?? []}
          lessonPaths={lessonPaths}
          onChange={choices => answer(question.code, choices)}
          onPrevious={() => show(questions[index - 1]?.code ?? 'start')}
          onNext={goOn}
        />
      )}
      {screen === 'result' && (
        <CheckResult
          answers={answers}
          date={date}
          lessonPaths={lessonPaths}
          onReview={code => {
            setReview(true);
            show(code);
          }}
        />
      )}
      {(screen !== 'start' || Object.keys(answers).length > 0) && (
        <Button
          variant="outlined"
          startIcon={<RestartAltIcon aria-hidden />}
          onClick={restart}
          sx={{ alignSelf: 'flex-start' }}
        >
          {text.restart}
        </Button>
      )}
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {text.memory}
      </Typography>
    </Stack>
  );
}
