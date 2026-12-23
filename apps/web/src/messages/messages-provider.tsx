'use client';
/**
 * The messages of the page in the browser (DEC-299): the layout gives the language of the request, and each component
 * of the browser reads the messages of that language with `useMessages`.
 */
import type { Language } from '@mva/shared';
import { createContext, use, type ReactNode } from 'react';
import { messagesOf } from './all';
import type { Messages } from './fr';

const LanguageContext = createContext<Language>('fr');

export function MessagesProvider({
  language,
  children,
}: {
  language: Language;
  children: ReactNode;
}) {
  return <LanguageContext value={language}>{children}</LanguageContext>;
}

export function useLanguage(): Language {
  return use(LanguageContext);
}

export function useMessages(): Messages {
  return messagesOf(use(LanguageContext));
}
