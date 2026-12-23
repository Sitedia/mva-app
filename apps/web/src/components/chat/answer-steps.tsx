'use client';
/**
 * The wait of an answer (CHAT-24): the steps that follow one another while the function works, over the still skeleton
 * of the answer (DEC-272). They tell the visitor what happens, not its progress.
 */
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { useMessages } from '@/messages/messages-provider';

const STEP_MILLISECONDS = 2500;

export function AnswerSteps() {
  const messages = useMessages();
  const [step, setStep] = useState(0);
  const last = messages.chat.steps.length - 1;
  useEffect(() => {
    if (step >= last) return;
    const next = setTimeout(() => setStep(step + 1), STEP_MILLISECONDS);
    return () => clearTimeout(next);
  }, [step, last]);
  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1.5} role="status" sx={{ alignItems: 'center' }}>
        <CircularProgress size={18} aria-hidden="true" />
        <Typography>{messages.chat.steps[step]}</Typography>
      </Stack>
      <Box aria-hidden>
        <Skeleton animation={false} width="95%" />
        <Skeleton animation={false} width="88%" />
        <Skeleton animation={false} width="60%" />
      </Box>
    </Stack>
  );
}
