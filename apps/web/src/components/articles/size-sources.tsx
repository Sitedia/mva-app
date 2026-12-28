'use client';
/**
 * DEC-416: a size of the table and the names of its sources, in a tooltip that opens at the touch, on the pointer, and
 * from the keyboard. The links to the sources stay in « Sources », at the bottom of the page.
 */
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';

export function SizeSources({ size, sources }: { size: string; sources: string }) {
  return (
    <Tooltip title={sources} describeChild arrow enterTouchDelay={0} leaveTouchDelay={6000}>
      <Box component="button" type="button" sx={buttonSx}>
        {size}
      </Box>
    </Tooltip>
  );
}

const buttonSx = {
  p: 0,
  border: 0,
  bgcolor: 'transparent',
  color: 'inherit',
  font: 'inherit',
  textAlign: 'left',
  cursor: 'help',
  textDecoration: 'underline dotted',
  textUnderlineOffset: '0.25em',
} as const;
