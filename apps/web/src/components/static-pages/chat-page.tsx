/**
 * The page of a conversation with Léo, `/creer-mon-amenagement` (DEC-278, DEC-292), and its translations (DEC-299): the
 * reader asks any question about their car and their trips, without an article (CONV-07). Its opener, written in
 * advance, invites any question, and its reply in a chip is an example question (CONV-08); then the thread of the
 * conversation (ChatThread), whose field follows the opener until the first message, then is fixed at the bottom
 * (DEC-281). The compact form of the header sends its question here (`?question=`, CHAT-27), which leaves at once.
 * The conversation lives in the page only: a reload starts a new one. The page itself is indexed and in the sitemap
 * (SEO-01); with a question, it isn't indexed, and `robots.txt` keeps the crawlers away from it, so that no crawler
 * ever sends a question to the model.
 */
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import type { Language } from '@mva/shared';
import type { Metadata } from 'next';
import { ChatThread } from '@/components/chat/chat-thread';
import { PageHead } from '@/components/layout/page-head';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { alternatesOf, staticPaths } from '@/seo/alternates';
import { openGraphOf, twitterOf } from '@/seo/open-graph';

type Parameters = Record<string, string | string[] | undefined>;

/** The question of the compact form of the header, if any. */
function questionOf(value: string | string[] | undefined): string {
  const question = (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
  return question.slice(0, 2000);
}

export function chatMetadata(language: Language, parameters: Parameters): Metadata {
  const messages = messagesOf(language);
  const text = messages.chatPage;
  const path = staticPathOf(language, 'chat');
  const isAsking = questionOf(parameters['question']) !== '';
  return {
    title: text.title,
    description: text.description,
    alternates: alternatesOf(path, staticPaths('chat')),
    openGraph: openGraphOf(
      path,
      { title: text.title, description: text.description },
      undefined,
      messages.site,
    ),
    twitter: twitterOf({ title: text.title, description: text.description }, messages.site),
    ...(isAsking && { robots: { index: false, follow: true } }),
  };
}

export function ChatPage({ language, parameters }: { language: Language; parameters: Parameters }) {
  const text = messagesOf(language).chatPage;
  const question = questionOf(parameters['question']);
  return (
    <Container component="main" sx={{ pt: 5 }}>
      <Stack spacing={5} sx={{ maxWidth: 620, mx: 'auto' }}>
        {/* DEC-292: the title of a list page (/vehicules), without the name of the site above it. */}
        <PageHead title={text.title} />
        <ChatThread
          // The question of the header starts its own conversation: a new question, a new thread.
          key={question}
          returnPath={staticPathOf(language, 'chat')}
          opener={text.opener}
          openerReply={text.openerReply}
          {...(question && { question, isAutoSent: true })}
          field="inline-first"
        />
      </Stack>
    </Container>
  );
}
