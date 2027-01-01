'use client';
/**
 * CONV-11: the chip at the end of a chapter, a question to Léo, on the right: in the secondary color of the theme
 * (DEC-337, a pale blue: the grey of DEC-334 was hardly ever tapped), with the icon `TextsmsOutlined` of MUI after the
 * question, in the size of its text and the blue of the theme (DEC-346). A tap opens the window of Léo, which asks it at
 * once (DEC-333).
 */
import Chip from '@mui/material/Chip';
import TextsmsOutlined from '@mui/icons-material/TextsmsOutlined';
import { useMessages } from '@/messages/messages-provider';
import { useLeo } from './leo-provider';

export function ChapterChip({ question, chapter }: { question: string; chapter: number }) {
  const messages = useMessages();
  const { askFromChapter } = useLeo();
  return (
    <Chip
      color="secondary"
      icon={<TextsmsOutlined fontSize="inherit" />}
      label={question}
      aria-label={messages.conversation.askChip(question)}
      aria-haspopup="dialog"
      // ANA-04: a question that the page proposes, as the follow-up questions before DEC-333.
      data-mva-click="follow-up"
      onClick={() => askFromChapter(question, chapter)}
      sx={chipSx}
    />
  );
}

const chipSx = {
  alignSelf: 'flex-end',
  border: '1px solid color-mix(in srgb, var(--mui-palette-secondary-main) 20%, transparent)',
  transition: 'transform 160ms ease, border-color 160ms ease',
  '&:active': { boxShadow: 'none' },
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover': {
      transform: 'translateY(-1px)',
      borderColor: 'color-mix(in srgb, var(--mui-palette-secondary-main) 38%, transparent)',
    },
  },
  // The icon after the question.
  flexDirection: 'row-reverse',
  '& .MuiChip-icon': { ml: -0.75, mr: 1.25 },
  // DS-02: a target of 44 px around a chip of 32 px.
  '&::after': { content: '""', position: 'absolute', inset: '-6px 0' },
} as const;
