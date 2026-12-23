'use client';
/**
 * The search field of `/savoir` (DOC-09): a plain GET form, which works without JavaScript. With it, the search opens
 * within the page, and its button turns while the results are being read (DEC-379).
 */
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import { useRouter } from 'next/navigation';
import { useTransition, type FormEvent } from 'react';
import { roundSx } from '@/components/layout/bar-line';
import { Icon } from '@/components/layout/icon';
import { useMessages } from '@/messages/messages-provider';

/** `action`: the path of the list, in the language of the page. */
export function SearchForm({ action, query = '' }: { action: string; query?: string }) {
  const text = useMessages().documents;
  const router = useRouter();
  const [isSearching, startSearch] = useTransition();

  function search(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (isSearching) return;
    const words = new FormData(event.currentTarget).get('q');
    if (typeof words !== 'string') return;
    startSearch(() => router.push(`${action}?${new URLSearchParams({ q: words }).toString()}`));
  }

  return (
    <Box
      component="form"
      action={action}
      method="get"
      role="search"
      aria-busy={isSearching}
      onSubmit={search}
      sx={searchSx}
    >
      <InputBase
        name="q"
        type="search"
        required
        defaultValue={query}
        placeholder={text.searchPlaceholder}
        inputProps={{ 'aria-label': text.searchLabel, minLength: 2, maxLength: 100 }}
        sx={{ flex: 1 }}
      />
      <IconButton type="submit" aria-label={text.searchButton} sx={roundSx}>
        {isSearching ? (
          <CircularProgress size={20} color="inherit" aria-hidden="true" />
        ) : (
          <Icon name="search" />
        )}
      </IconButton>
    </Box>
  );
}

const searchSx = {
  display: 'flex',
  alignItems: 'center',
  height: 54,
  pl: 2.5,
  pr: 1,
  border: 1,
  borderColor: 'divider',
  borderRadius: 99,
  bgcolor: 'background.paper',
  '&:focus-within': { borderColor: 'primary.main' },
} as const;
