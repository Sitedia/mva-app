'use client';
/** The checklist under its introduction, the same in its page (GLIST-02) and in its window (GLIST-09). */
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMessages } from '@/messages/messages-provider';
import { GearListEditor, type GearListContent } from './gear-list-editor';

export function GearList({ content }: { content: GearListContent | null }) {
  const text = useMessages().gearList;
  return (
    <Stack spacing={5}>
      {/* DEC-334: the whole width of the column, in the letters of a paragraph. */}
      <Typography sx={{ fontSize: 16, lineHeight: 1.65 }}>
        {content ? text.intro : text.unavailable}
      </Typography>
      {content && <GearListEditor {...content} />}
    </Stack>
  );
}
