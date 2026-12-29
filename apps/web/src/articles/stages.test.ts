/**
 * DEC-244, DEC-326: the stages of the path, filters of its sheets in every language.
 */
import { describe, expect, it } from 'vitest';
import { stageFilters, stagesOf } from './stages';

const SHEETS = [
  { stage: 'decouvrir', stageName: 'Discover' },
  { stage: 'dormir', stageName: 'Sleep' },
  { stage: 'dormir', stageName: 'Sleep' },
  { stage: null, stageName: null },
];

describe('stagesOf', () => {
  it('lists each stage once, in the order of the sheets', () => {
    expect(stagesOf(SHEETS)).toEqual([
      { code: 'decouvrir', name: 'Discover' },
      { code: 'dormir', name: 'Sleep' },
    ]);
  });
});

describe('stageFilters', () => {
  it('leads to the home page of the language, filtered, and marks the stage chosen', () => {
    const stages = stagesOf(SHEETS);
    expect(stageFilters(stages, stages[1], 'en')).toEqual({
      label: 'Stages of the journey',
      tabs: [
        { label: 'All', href: '/en/guides', current: false },
        { label: 'Discover', href: '/en?etape=decouvrir', current: false },
        { label: 'Sleep', href: '/en?etape=dormir', current: true },
      ],
    });
    expect(stageFilters(stages, undefined, 'fr').tabs[0]).toEqual({
      label: 'Tout',
      href: '/fiches-pratiques',
      current: true,
    });
  });
});
