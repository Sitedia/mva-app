'use client';
/**
 * CONT-03, DEC-380: the line at the end of a sheet, beside the photo of the author: ask Léo, whose window opens, or
 * write to the author.
 */
import Avatar from '@mui/material/Avatar';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Language } from '@mva/shared';
import Image from 'next/image';
import author from '../../../brand/author-portrait.webp';
import { useLeo } from '@/components/chat/leo-provider';
import type { AuthorMessages } from '@/messages/author.fr';
import { contactPath } from '@/navigation/contact-path';

export function WriteLine({
  language,
  text,
}: {
  language: Language;
  text: AuthorMessages['sheetLine'];
}) {
  const { openFromSheet } = useLeo();
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 3 }}>
      <Avatar sx={{ width: 48, height: 48 }}>
        <Image src={author} alt="" width={48} height={48} sizes="48px" />
      </Avatar>
      <Typography>
        {text.question}{' '}
        <Link
          component="button"
          type="button"
          aria-haspopup="dialog"
          onClick={openFromSheet}
          sx={{ font: 'inherit', verticalAlign: 'baseline' }}
        >
          {text.leo}
        </Link>
        {text.or} <Link href={contactPath(language, 'project')}>{text.write}</Link>.
      </Typography>
    </Stack>
  );
}
