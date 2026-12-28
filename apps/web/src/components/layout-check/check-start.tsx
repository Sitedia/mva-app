'use client';
/**
 * The first screen (CHECK-01): what the page does, its notice in one line, and the two parts of the car that open a
 * question of their own.
 */
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CAR_CHOICES, type ChoiceCode } from '@/layout-check/questions';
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
        choices={CAR_CHOICES}
        chosen={chosen}
        onTouch={choice =>
          onChange(
            chosen.includes(choice)
              ? chosen.filter(other => other !== choice)
              : [...chosen, choice],
          )
        }
      />
      <Button variant="contained" onClick={onStart} sx={{ alignSelf: 'flex-start' }}>
        {text.start}
      </Button>
    </Stack>
  );
}
