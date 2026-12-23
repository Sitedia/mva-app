/**
 * RET-15: the judgement of the relevance of a retrieval, from its scores and the words of the question.
 */
import { describe, expect, it } from 'vitest';
import { judgeRelevance } from '../src/knowledge/judge-relevance.js';

const CANDIDATES = [
  { type: 'testimonial', name: 'La recette de Claire', tags: ['recette'] },
  { type: 'concept', name: 'Le rideau', tags: ['rideau occultant'] },
];

function levelOf(question: string, nodeScore: number, chapterScore: number): string {
  return judgeRelevance(question, CANDIDATES, nodeScore, chapterScore).level;
}

describe('judge-relevance', () => {
  it('RET-15: the best of the two scores gives the level', () => {
    expect(levelOf('comment dormir ?', 0.1, 0.45)).toBe('strong');
    expect(levelOf('comment dormir ?', 0.2, 0)).toBe('weak');
    expect(levelOf('comment dormir ?', 0.05, 0.03)).toBe('weak');
    expect(levelOf('comment dormir ?', 0.1, 0.01)).toBe('none');
  });

  it('RET-15: a name of the base in the question is never off the subject, the name of a testimony aside', () => {
    expect(levelOf('des rideaux de douche', 0.05, 0)).toBe('weak');
    expect(levelOf('une recette', 0.05, 0)).toBe('none');
  });
});
