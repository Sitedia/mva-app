/** CHAT-38, DEC-388: an answer cites what it leans on outside the site, and nothing else. */
import { describe, expect, it } from 'vitest';
import { externalSourcesOf } from '../src/knowledge/external-sources.js';

const node = (code: string) => ({
  code,
  type: 'concept',
  name: code,
  description: '',
  properties: {},
});

function externalSources(
  anchors: { code: string; sources: string[]; url?: string }[],
  used: string[],
): string[] {
  return externalSourcesOf(
    {
      knowledge: { anchorNodes: anchors.map(({ code }) => node(code)) } as never,
      anchorSources: anchors.map(({ sources, url = null }) => ({ sources, url })),
    },
    new Set(used),
  );
}

describe('the sources of an answer (CHAT-38)', () => {
  it('takes one source of each entity used in turn, without a repeat', () => {
    const anchors = [
      { code: 'aeration', sources: ['Loi A : https://a.fr', 'Notice B : https://b.fr'] },
      { code: 'unused', sources: ['Blog Z : https://z.fr'] },
      { code: 'buee', sources: ['Loi A : https://a.fr', 'Etude C : https://c.fr'] },
    ];
    expect(externalSources(anchors, ['aeration', 'buee'])).toEqual([
      'Loi A : https://a.fr',
      'Notice B : https://b.fr',
      'Etude C : https://c.fr',
    ]);
  });

  it('cites the page of a testimony, and eight sources at most', () => {
    const [first] = externalSources(
      [{ code: 'rosa', sources: [], url: 'https://youtu.be/x' }],
      ['rosa'],
    );
    expect(first).toBe('rosa : https://youtu.be/x');
    const many = Array.from({ length: 12 }, (_, index) => `Source ${index}`);
    expect(externalSources([{ code: 'aeration', sources: many }], ['aeration'])).toHaveLength(8);
  });

  it('cites nothing when the entities used have no source', () => {
    expect(externalSources([{ code: 'aeration', sources: [] }], ['aeration'])).toEqual([]);
    expect(externalSources([], [])).toEqual([]);
  });
});
