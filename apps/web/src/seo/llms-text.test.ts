/**
 * SEO-07, DEC-361: `/llms.txt` sums up the site, its sheets in the order of the path, and the size of its knowledge.
 */
import type { ArticleItem } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { llmsText } from './llms-text';

const SITE = 'https://ma-voiture-amenagee.fr';

function sheet(code: string, order: number, title: string): ArticleItem {
  return { code, order, title, description: `La fiche ${order}.` } as ArticleItem;
}

describe('llmsText (SEO-07)', () => {
  const sheets = [sheet('premiere', 1, 'La première fiche'), sheet('seconde', 2, 'La seconde')];

  it('lists the sheets with their number, their address, and their description', () => {
    const text = llmsText(SITE, sheets, { concepts: 4321, testimonies: 900, relations: 12_345 });
    expect(text.startsWith('# Ma Voiture Aménagée\n\n> ')).toBe(true);
    expect(text).toContain(
      `- [1. La première fiche](${SITE}/guides-pratiques/premiere): La fiche 1. ([Markdown](${SITE}/guides-pratiques/premiere.md))\n- [2. La seconde]`,
    );
    expect(text).toContain('2 fiches pratiques');
    expect(text).toContain('4\u{202F}321 notions et 12\u{202F}345 relations');
    expect(text).toContain(`(${SITE}/mcp)`);
    expect(text).toContain(`- [English](${SITE}/en)`);
  });

  it('says nothing of the size of the knowledge when it is unknown', () => {
    expect(llmsText(SITE, sheets, null)).not.toContain('notions');
  });
});
