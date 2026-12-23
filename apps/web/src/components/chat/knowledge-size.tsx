'use client';
/**
 * DEC-237: the size of the knowledge of the assistant (its concepts, its testimonies, and its relations, counted by the corpus at its
 * publication), read once by the layout and given to every notice under an answer; null before its first count.
 */
import { createContext, use, type ReactNode } from 'react';
import type { KnowledgeSize } from './french-number';

const KnowledgeSizeContext = createContext<KnowledgeSize | null>(null);

export function KnowledgeSizeProvider({
  size,
  children,
}: {
  size: KnowledgeSize | null;
  children: ReactNode;
}) {
  return <KnowledgeSizeContext value={size}>{children}</KnowledgeSizeContext>;
}

export function useKnowledgeSize(): KnowledgeSize | null {
  return use(KnowledgeSizeContext);
}
