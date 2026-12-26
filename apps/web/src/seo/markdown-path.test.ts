/**
 * SEO-10: which pages have a Markdown version, and which requests ask for it.
 */
import { describe, expect, it } from 'vitest';
import { markdownAlternate, markdownTargetOf, shouldAnswerMarkdown } from './markdown-path';

describe('markdownTargetOf (SEO-10)', () => {
  it('names the sheets and the lessons of each language', () => {
    expect(markdownTargetOf('/guides-pratiques/buee')).toEqual({
      kind: 'sheet',
      language: 'fr',
      code: 'buee',
    });
    expect(markdownTargetOf('/savoir/buee')).toMatchObject({ kind: 'document', language: 'fr' });
    expect(markdownTargetOf('/en/condensation')).toMatchObject({ kind: 'sheet', language: 'en' });
    expect(markdownTargetOf('/en/knowledge/buee')).toEqual({
      kind: 'document',
      language: 'en',
      code: 'buee',
    });
  });

  it('names the case studies (STUDY-01)', () => {
    expect(markdownTargetOf('/etudes-de-cas/lea-dacia-duster-2')).toEqual({
      kind: 'document',
      language: 'fr',
      code: 'etude-lea-dacia-duster-2',
    });
  });

  it('leaves the lists, the static pages, and the other sections', () => {
    for (const path of [
      '/etudes-de-cas',
      '/etudes-de-cas/page/2',
      '/',
      '/savoir',
      '/savoir/page/2',
      '/road-trips/x',
      '/en',
      '/en/knowledge',
      '/en/road-trips/x',
      '/en/knowledge/page/2',
      '/qui-suis-je',
      '/mcp',
    ]) {
      expect(markdownTargetOf(path), path).toBeNull();
    }
  });
});

describe('shouldAnswerMarkdown (SEO-10)', () => {
  it('wants Markdown named before HTML', () => {
    expect(shouldAnswerMarkdown('text/markdown, text/html;q=0.9, */*;q=0.1')).toBe(true);
    expect(shouldAnswerMarkdown('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(false);
    expect(shouldAnswerMarkdown('text/html, text/markdown')).toBe(false);
    expect(shouldAnswerMarkdown('*/*')).toBe(false);
    expect(shouldAnswerMarkdown(null)).toBe(false);
  });
});

it('markdownAlternate (SEO-10): the address of the page, followed by .md', () => {
  expect(markdownAlternate('/savoir/buee')).toEqual({
    types: { 'text/markdown': '/savoir/buee.md' },
  });
});
