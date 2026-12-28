/**
 * A line of facts (DEC-334): the date of a page, the period and the nights of a road trip. Its parts side by side, a
 * small dot between them, at the same space on both sides. The dot is drawn by the style: MUI clones a `divider`, which
 * comes undefined from the server on the dev server, and the page answered 500.
 */
import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';

export function FactsLine({ parts }: { parts: ReactNode[] }) {
  return (
    <Stack direction="row" spacing={0.75} useFlexGap sx={lineSx}>
      {parts.filter(Boolean).map((part, index) => (
        <span key={index}>{part}</span>
      ))}
    </Stack>
  );
}

const lineSx = {
  flexWrap: 'wrap',
  // Without a text for a screen reader.
  '& > span + span::before': { content: '"·" / ""', mr: 0.75 },
} as const;
