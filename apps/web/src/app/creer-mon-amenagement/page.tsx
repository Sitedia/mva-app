/**
 * The page of a conversation with Léo, `/creer-mon-amenagement` (DEC-278, DEC-292), in French; its translations are
 * under `/<language>`.
 */
import type { Metadata } from 'next';
import { ChatPage, chatMetadata } from '@/components/static-pages/chat-page';

type Properties = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Properties): Promise<Metadata> {
  return chatMetadata('fr', await searchParams);
}

export default async function FrenchChatPage({ searchParams }: Properties) {
  return <ChatPage language="fr" parameters={await searchParams} />;
}
