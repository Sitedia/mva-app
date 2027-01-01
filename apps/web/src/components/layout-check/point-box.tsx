'use client';
/**
 * The box of a point to correct (CHECK-02): how serious it is, the choice of the reader, why it is a problem, what
 * replaces it, and its lesson when it is published. Red for a danger or an important point, the ink of the page for one
 * that is only good to know, so that the red keeps its meaning.
 */
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { cautionSx } from '@/components/articles/prose';
import { FIX_POINTS, type PointCode } from '@/layout-check/fix-points';
import type { LessonPaths } from '@/layout-check/lesson-paths';
import { useLayoutCheckMessages } from './use-layout-check-messages';

type Properties = {
  point: PointCode;
  lessonPaths: LessonPaths;
  /** In the result: the question of the point, over it, and the button that opens it again, under it. */
  question?: string;
  children?: ReactNode;
};

export function PointBox({ point, lessonPaths, question, children }: Properties) {
  const text = useLayoutCheckMessages();
  const { severity, lesson } = FIX_POINTS[point];
  const { why, instead } = text.points[point];
  const lessonPath = lessonPaths[lesson];
  return (
    <Box sx={severity === 'notice' ? noticeSx : cautionSx}>
      <Typography variant="body2">
        <strong>{text.severities[severity]}</strong>
        {question && ` · ${question}`}
      </Typography>
      <Typography>
        <strong>{text.choices[point]}</strong>
      </Typography>
      <Typography>{why}</Typography>
      <Typography>
        <strong>{text.insteadLabel}</strong> {instead}
      </Typography>
      {lessonPath && <Link href={lessonPath}>{text.lesson}</Link>}
      {children}
    </Box>
  );
}

const noticeSx = {
  ...cautionSx,
  bgcolor: 'action.hover',
  borderColor: 'divider',
  borderLeftColor: 'text.primary',
} as const;
