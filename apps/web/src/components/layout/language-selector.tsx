'use client';
/**
 * The selector of the language in the menu (TRANS-11, DEC-299): the eight languages in their own words; a choice opens
 * the same page in that language (its `hreflang` link), else the home page of that language, and keeps the choice a
 * year in the cookie `language`.
 */
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { LANGUAGES, type Language } from '@mva/shared';
import { languageCookie, pageAlternates, switchTarget } from '@/languages/language-choice';
import { LANGUAGE_NAMES } from '@/languages/languages';
import { useLanguage, useMessages } from '@/messages/messages-provider';

function choose(language: Language): void {
  document.cookie = languageCookie(language);
  // A whole load, so that the layout of the page is rendered again in the language.
  globalThis.location.assign(switchTarget(language, pageAlternates()));
}

/**
 * DEC-334: a select of MUI. Its list opens inside the menu, a dialog in the top layer, which a list in the body would
 * stay behind.
 */
export function LanguageSelector() {
  const messages = useMessages();
  return (
    <TextField
      select
      size="small"
      label={messages.languages.label}
      value={useLanguage()}
      onChange={event => choose(event.target.value as Language)}
      slotProps={{
        select: {
          MenuProps: {
            disablePortal: true,
            // No shadow (DEC-334): a thin line around the list.
            slotProps: { paper: { variant: 'outlined' } },
          },
        },
      }}
      sx={{ minWidth: 180 }}
    >
      {LANGUAGES.map(language => (
        <MenuItem key={language} value={language} lang={language}>
          {LANGUAGE_NAMES[language]}
        </MenuItem>
      ))}
    </TextField>
  );
}
