/**
 * A line of facts (DEC-334): the date of a page, the period and the nights of a road trip. Its parts side by side, a
 * small dot between them, at the same space on both sides.
 */
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';

export function FactsLine({ parts }: { parts: ReactNode[] }) {
  return (
    <Stack
      direction="row"
      spacing={0.75}
      useFlexGap
      divider={
        <Box component="span" aria-hidden>
          ·
        </Box>
      }
      sx={{ flexWrap: 'wrap' }}
    >
      {parts.filter(Boolean).map((part, index) => (
        <span key={index}>{part}</span>
      ))}
    </Stack>
  );
}
