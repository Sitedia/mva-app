'use client';
/**
 * The first screen (CHECK-01): what the page does, its notice in one line, and the two parts of the car that open a
 * question of their own, or none of them: « Commencer » waits for one choice at least.
 */
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { toggled } from '@/layout-check/answers';
import { CAR_CHOICES, NONE, type ChoiceCode } from '@/layout-check/questions';
import { ChoiceList } from './choice-list';
import { useLayoutCheckMessages } from './use-layout-check-messages';

type Properties = {
  chosen: ChoiceCode[];
  onChange: (choices: ChoiceCode[]) => void;
  onStart: () => void;
};

export function CheckStart({ chosen, onChange, onStart }: Properties) {
  const text = useLayoutCheckMessages();
  return (
    <Stack spacing={3}>
      <Typography>{text.intro}</Typography>
      <Typography sx={{ color: 'text.secondary' }}>{text.shortNotice}</Typography>
      <Typography id="layout-check-car">{text.car}</Typography>
      <ChoiceList
        labelledBy="layout-check-car"
        choices={[...CAR_CHOICES, NONE]}
        chosen={chosen}
        onTouch={choice => onChange(toggled({ alone: [] }, chosen, choice))}
      />
      <Button
        variant="contained"
        disabled={chosen.length === 0}
        onClick={onStart}
        sx={{ alignSelf: 'flex-start' }}
      >
        {text.start}
      </Button>
    </Stack>
  );
}
