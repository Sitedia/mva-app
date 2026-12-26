'use client';
/**
 * Léo on every page (CONV-12, DEC-333, DEC-334): the floating button at the bottom right, the window that it opens over
 * the whole screen, and the conversation, which lives here, in the layout. Each opening starts a new conversation
 * (DEC-378); the back button, from a page that Léo proposed, finds the answer again. A page tells its context with `LeoPage`; the chip of a chapter asks its question
 * with `useLeo`. The page that holds its own thread (SITE-05) has neither the button nor the window.
 */
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';
import { capturePostHogEvent } from '@/analytics/posthog';
import { FullScreenWindow } from '@/components/layout/full-screen-window';
import { takeUnsentQuestion } from '@/conversation/unsent-question';
import { staticPathOf } from '@/languages/language-paths';
import { storageOf } from '@/measure/send';
import { useLanguage, useMessages } from '@/messages/messages-provider';
import { LeoButton } from './leo-button';
import { useConversation } from './use-conversation';

// Loaded at the first opening: most visits never open the window.
const LeoWindow = dynamic(async () => {
  const { LeoWindow } = await import('./leo-window');
  return LeoWindow;
});

/** What a page gives to Léo: the article or the document that he has read. */
export type LeoContext = { articleCode: string };

type Leo = {
  setPage: (page: LeoContext | null) => void;
  /** CONV-11: opens the window and asks the question of the chip of a chapter. */
  askFromChapter: (question: string, chapter: number) => void;
  /** METH-04: opens the window and asks what the base knows about a notion of the page. */
  askAboutNotion: (question: string) => void;
  /** CONT-03: opens the window on a new conversation, from the end of a sheet. */
  openFromSheet: () => void;
};

const LeoReactContext = createContext<Leo>({
  setPage: () => {},
  askFromChapter: () => {},
  askAboutNotion: () => {},
  openFromSheet: () => {},
});

export function useLeo(): Leo {
  return use(LeoReactContext);
}

/** The context of a page for the window of Léo; it renders nothing. */
export function LeoPage({ articleCode }: LeoContext) {
  const { setPage } = useLeo();
  useEffect(() => {
    setPage({ articleCode });
    return () => setPage(null);
  }, [articleCode, setPage]);
  return null;
}

export function LeoProvider({ children }: { children: ReactNode }) {
  const messages = useMessages();
  const chatPath = staticPathOf(useLanguage(), 'chat');
  const pathname = usePathname();
  const [page, setPage] = useState<LeoContext | null>(null);
  const [isOpen, setOpen] = useState(false);
  const conversation = useConversation({ articleCode: page?.articleCode });
  const hasOwnThread = pathname === chatPath;

  // CONV-13: the question kept before the page was loaded again. It leaves on the next turn of the event loop: the page
  // has hydrated (React refuses a Server Function before, error 441) and has told its context.
  const askUnsent = useRef<() => void>(() => {});
  askUnsent.current = () => {
    const unsent = takeUnsentQuestion(storageOf('sessionStorage'));
    if (unsent === null) return;
    setOpen(true);
    conversation.submit(unsent, 'resent', true);
  };
  useEffect(() => {
    if (hasOwnThread) return;
    const timer = setTimeout(() => askUnsent.current(), 0);
    return () => clearTimeout(timer);
  }, []);

  function openEmpty(source: 'launcher' | 'sheet_end'): void {
    open(source);
    conversation.restart();
  }

  function open(source: 'launcher' | 'sheet_end' | 'chapter_chip' | 'notion'): void {
    capturePostHogEvent('chat_opened', { source, article: page?.articleCode ?? null });
    setOpen(true);
  }

  function askFromChapter(question: string, chapter: number): void {
    open('chapter_chip');
    conversation.submitChip(question, 'chapter_chip', { chapter, isNew: true });
  }

  function askAboutNotion(question: string): void {
    open('notion');
    conversation.submit(question, 'notion', true);
  }

  return (
    <LeoReactContext
      value={{
        setPage,
        askFromChapter,
        askAboutNotion,
        openFromSheet: () => openEmpty('sheet_end'),
      }}
    >
      {children}
      {!hasOwnThread && (
        <>
          <LeoButton href={chatPath} onOpen={() => openEmpty('launcher')} />
          <FullScreenWindow
            name="leo"
            title={messages.leo.title}
            closeLabel={messages.leo.close}
            isOpen={isOpen}
            onOpenChange={setOpen}
          >
            <LeoWindow conversation={conversation} returnPath={pathname} />
          </FullScreenWindow>
        </>
      )}
    </LeoReactContext>
  );
}
