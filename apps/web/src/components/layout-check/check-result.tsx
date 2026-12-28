'use client';
/**
 * The result (CHECK-03, CHECK-04): the notice first, never folded, then the points to correct, the most serious first, the
 * questions to check, and what is already well done. No mark, no percentage: they would pass for a guarantee.
 */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import NextLink from 'next/link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { panelSx } from '@/components/articles/prose';
import { staticPathOf } from '@/languages/language-paths';
import { resultOf, type Answers } from '@/layout-check/answers';
import type { LessonPaths } from '@/layout-check/lesson-paths';
import type { QuestionCode } from '@/layout-check/questions';
import { useLanguage, useMessages } from '@/messages/messages-provider';
import { localDate } from '@/text/dates';
import { PointBox } from './point-box';
import { useLayoutCheckMessages } from './use-layout-check-messages';

type Properties = {
  answers: Answers;
  date: string;
  lessonPaths: LessonPaths;
  onReview: (code: QuestionCode) => void;
};

export function CheckResult({ answers, date, lessonPaths, onReview }: Properties) {
  const text = useLayoutCheckMessages();
  const { locale } = useMessages().site;
  const gearListPath = staticPathOf(useLanguage(), 'gearList');
  const { toFix, toCheck, done } = resultOf(answers);
  const reviewButton = (code: QuestionCode) => (
    <Button
      size="small"
      color="inherit"
      onClick={() => onReview(code)}
      aria-label={`${text.review} : ${text.questions[code]}`}
      sx={{ alignSelf: 'flex-start', ml: -1 }}
    >
      {text.review}
    </Button>
  );
  return (
    <Stack spacing={4}>
      <Stack spacing={2}>
        <Typography variant="h2">{text.resultTitle}</Typography>
        <Box role="note" sx={panelSx}>
          {text.notice}
        </Box>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {text.answeredOn(localDate(date, locale))}
        </Typography>
      </Stack>
      <Part title={text.toFix}>
        {toFix.length === 0 && <Typography>{text.nothingToFix}</Typography>}
        {toFix.map(({ question, point }) => (
          <PointBox
            key={point}
            point={point}
            lessonPaths={lessonPaths}
            question={text.questions[question]}
          >
            {reviewButton(question)}
          </PointBox>
        ))}
      </Part>
      {toCheck.length > 0 && (
        <Part title={text.toCheck}>
          <Typography>{text.toCheckHelp}</Typography>
          {toCheck.map(code => (
            <Stack key={code} sx={{ alignItems: 'flex-start' }}>
              <Typography>{text.questions[code]}</Typography>
              {reviewButton(code)}
            </Stack>
          ))}
        </Part>
      )}
      {done.length > 0 && (
        <Part title={text.done}>
          {done.map(({ question, choices }) => (
            <Box key={question}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {text.questions[question]}
              </Typography>
              <Typography>{choices.map(choice => text.choices[choice]).join(' · ')}</Typography>
            </Box>
          ))}
        </Part>
      )}
      <Button
        variant="outlined"
        component={NextLink}
        href={gearListPath}
        sx={{ alignSelf: 'flex-start' }}
      >
        {text.gearList}
      </Button>
    </Stack>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack component="section" spacing={2}>
      <Typography variant="h3">{title}</Typography>
      {children}
    </Stack>
  );
}
