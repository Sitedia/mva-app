'use client';
/**
 * « Observations » (GLIST-02): what the reader wants to remember, 500 characters at most, kept in their cookie only,
 * hidden from the recordings of PostHog (`ph-no-capture`) and never sent in a shared link.
 */
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { MAX_NOTES } from '@/gear-list/gear-state';
import { useMessages } from '@/messages/messages-provider';

type Properties = { notes: string; onChange: (notes: string) => void; onLeave: () => void };

export function Observations({ notes, onChange, onLeave }: Properties) {
  const text = useMessages().gearList;
  return (
    <Box component="section" className="ph-no-capture">
      <Typography component="h2" id="observations" sx={{ fontSize: 17, mb: 1.5 }}>
        {text.notesTitle}
      </Typography>
      <TextField
        fullWidth
        multiline
        minRows={3}
        placeholder={text.notesPlaceholder}
        helperText={`${notes.length} / ${MAX_NOTES}`}
        value={notes}
        onChange={event => onChange(event.target.value)}
        onBlur={onLeave}
        slotProps={{
          htmlInput: { maxLength: MAX_NOTES, 'aria-labelledby': 'observations' },
          formHelperText: { sx: { textAlign: 'right' } },
        }}
      />
    </Box>
  );
}
