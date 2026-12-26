/** CAR-01: the other generations of a model of car. */
import { describe, expect, it } from 'vitest';
import { articlePath } from '@/navigation/paths';
import { messages } from '@/messages/fr';
import { generationLinks } from './generations';

const GENERATIONS = [
  { code: 'dacia-duster-1', name: 'Dacia Duster', from: 2010, to: 2017 },
  { code: 'dacia-duster-3', name: 'Dacia Duster', from: 2024, to: null },
];

function oldestOnly(code: string) {
  return code === 'dacia-duster-1' ? '/en/duster-1' : undefined;
}

describe('generationLinks (CAR-01)', () => {
  it('names each generation by its years', () => {
    expect(generationLinks(GENERATIONS, articlePath, messages.vehicles)).toEqual([
      { href: articlePath('dacia-duster-1'), text: 'Dacia Duster (2010-2017)' },
      { href: articlePath('dacia-duster-3'), text: 'Dacia Duster (depuis 2024)' },
    ]);
  });

  it('leaves out the sheets that are not translated', () => {
    expect(generationLinks(GENERATIONS, oldestOnly, messages.vehicles)).toHaveLength(1);
  });
});
