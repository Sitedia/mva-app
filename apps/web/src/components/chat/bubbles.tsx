/**
 * The messages of a conversation (CONV-01, DEC-235, DEC-334): the answer of Léo as free text over the whole width, the
 * message of the reader on the right, in a light grey bubble, and the question that closes an answer, on the left, in the
 * color of the chip of a chapter (DEC-378).
 */
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { ReactNode, Ref } from 'react';

/** DEC-268: an answer has no bold; its emphasis keeps the weight of the text. */
export function AssistantBubble({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ alignSelf: 'stretch', '&& strong, && b': { fontWeight: 'inherit' } }}>
      {typeof children === 'string' ? <Typography>{children}</Typography> : children}
    </Box>
  );
}

/** CONV-08, DEC-378: the question that closes an answer, as a message that Léo writes: the chip of a chapter, no icon. */
export function QuestionBubble({ question }: { question: string }) {
  return <Chip color="secondary" label={question} sx={questionSx} />;
}

export function ReaderBubble({
  text,
  ref,
}: {
  text: string;
  ref?: Ref<HTMLDivElement> | undefined;
}) {
  return (
    <Box
      ref={ref}
      sx={{
        alignSelf: 'flex-end',
        maxWidth: '85%',
        scrollMarginTop: 84,
        px: 2,
        py: 1.25,
        borderRadius: '18px',
        bgcolor: 'background.fill',
      }}
    >
      <Typography sx={{ whiteSpace: 'pre-line' }}>{text}</Typography>
    </Box>
  );
}

const questionSx = {
  alignSelf: 'flex-start',
  maxWidth: '85%',
  // A question may take several lines.
  height: 'auto',
  borderRadius: '18px',
  '& .MuiChip-label': { px: 2, py: 1.25, whiteSpace: 'normal', fontSize: 16, lineHeight: 1.5 },
} as const;
