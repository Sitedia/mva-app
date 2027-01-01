'use client';
/**
 * The choices of a question, each a whole line to touch (CHECK-01): boxes to check, or buttons of which one is on when the
 * question takes one answer.
 */
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import type { ChoiceCode } from '@/layout-check/questions';
import { useLayoutCheckMessages } from './use-layout-check-messages';

type Properties = {
  /** The id of the text that names the list. */
  labelledBy: string;
  choices: readonly ChoiceCode[];
  chosen: ChoiceCode[];
  isSingle?: boolean;
  onTouch: (choice: ChoiceCode) => void;
};

export function ChoiceList({ labelledBy, choices, chosen, isSingle = false, onTouch }: Properties) {
  const text = useLayoutCheckMessages();
  const lines = choices.map(choice => (
    <FormControlLabel
      key={choice}
      value={choice}
      control={
        isSingle ? (
          <Radio />
        ) : (
          <Checkbox checked={chosen.includes(choice)} onChange={() => onTouch(choice)} />
        )
      }
      label={text.choices[choice]}
      sx={lineSx}
    />
  ));
  if (!isSingle) {
    return (
      <Box role="group" aria-labelledby={labelledBy} sx={listSx}>
        {lines}
      </Box>
    );
  }
  return (
    <RadioGroup
      aria-labelledby={labelledBy}
      value={chosen[0] ?? ''}
      onChange={(_, value) => {
        const choice = choices.find(code => code === value);
        if (choice) onTouch(choice);
      }}
      sx={listSx}
    >
      {lines}
    </RadioGroup>
  );
}

const listSx = { display: 'flex', flexDirection: 'column', flexWrap: 'nowrap', gap: 1.25 } as const;

const lineSx = {
  m: 0,
  px: 1.5,
  py: 0.75,
  minHeight: 50,
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  borderRadius: '14px',
  transition: 'background-color 160ms ease, border-color 160ms ease',
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover': { bgcolor: 'background.fill' },
  },
  '&:has(input:checked)': {
    bgcolor: 'secondary.light',
    borderColor: 'secondary.main',
  },
} as const;
