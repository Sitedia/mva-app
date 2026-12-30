/**
 * PAGE-13, DEC-437, DEC-439: the direct answer of a sheet, over its photo, in the box of the goal of a lesson. Plain text,
 * each sentence on its own line, so that nobody meets a block of text; its label is only read by screen readers.
 */
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Language } from '@mva/shared';
import { sentencesOf } from '@/articles/sentences';
import { shortAnswerSx } from './prose';

export function SummaryBox({
  label,
  summary,
  language,
}: {
  label: string;
  summary: string;
  language: Language;
}) {
  return (
    <Box role="note" aria-label={label} sx={shortAnswerSx}>
      {sentencesOf(summary, language).map(sentence => (
        <Typography key={sentence} variant="inherit" component="p" sx={{ '& + &': { mt: 1 } }}>
          {sentence}
        </Typography>
      ))}
    </Box>
  );
}
