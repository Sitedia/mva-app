'use client';
/** The texts of « Vérifier mon aménagement » in the language of the page, in the browser. */
import { layoutCheckMessagesOf } from '@/messages/layout-check';
import type { LayoutCheckMessages } from '@/messages/layout-check.fr';
import { useLanguage } from '@/messages/messages-provider';

export function useLayoutCheckMessages(): LayoutCheckMessages {
  return layoutCheckMessagesOf(useLanguage());
}
