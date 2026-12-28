'use client';
/**
 * One question (CHECK-01, CHECK-02): its choices, then, under them and at once, the box of each point that a choice
 * opens. « Suivant » comes with a good choice; after another one, « Continuer, je corrigerai plus tard » keeps the point
 * for the result.
 */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { pointsOf, hasOneAnswer, toggled } from '@/layout-check/answers';
import type { LessonPaths } from '@/layout-check/lesson-paths';
import { UNSURE, type ChoiceCode, type Question } from '@/layout-check/questions';
import { ChoiceList } from './choice-list';
import { PointBox } from './point-box';
import { useLayoutCheckMessages } from './use-layout-check-messages';

type Properties = {
  question: Question;
  position: string;
  chosen: ChoiceCode[];
  lessonPaths: LessonPaths;
  onChange: (choices: ChoiceCode[]) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function CheckQuestion(properties: Properties) {
  const { question, position, chosen, lessonPaths, onChange, onPrevious, onNext } = properties;
  const text = useLayoutCheckMessages();
  const points = pointsOf(question, chosen);
  const isSingle = hasOneAnswer(question);
  return (
    <Stack spacing={3}>
      <Stack spacing={1}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {position}
        </Typography>
        <Typography variant="h2" id="layout-check-question">
          {text.questions[question.code].replaceAll(/ (?=[?:])/g, '\u{A0}')}
        </Typography>
        {!isSingle && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {text.severalChoices}
          </Typography>
        )}
      </Stack>
      <ChoiceList
        labelledBy="layout-check-question"
        choices={[...question.choices, UNSURE]}
        chosen={chosen}
        isSingle={isSingle}
        onTouch={choice => onChange(toggled(question, chosen, choice))}
      />
      {/* Always in the page, so that a screen reader reads a box as soon as it comes. */}
      <Box aria-live="polite" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {points.map(point => (
          <PointBox key={point} point={point} lessonPaths={lessonPaths} />
        ))}
      </Box>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
        {chosen.length > 0 && (
          <Button variant="contained" onClick={onNext}>
            {points.length > 0 ? text.later : text.next}
          </Button>
        )}
        <Button color="inherit" onClick={onPrevious}>
          {text.previous}
        </Button>
      </Stack>
    </Stack>
  );
}
