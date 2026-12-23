/**
 * DEC-244, DEC-326: the stages of the path, the filters of the home page in every language, drawn from its sheets.
 */
import type { Language } from '@mva/shared';
import type { FilterTab } from '@/components/cards/filter-tabs';
import { homePathOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { stagePath } from '@/navigation/paths';

export type Stage = { code: string; name: string };

/** The stages in the order of their first sheet, each with its name in the language of the sheets. */
export function stagesOf(sheets: { stage: string | null; stageName: string | null }[]): Stage[] {
  const stages: Stage[] = [];
  for (const { stage, stageName } of sheets) {
    if (stage && stageName && stages.every(item => item.code !== stage)) {
      stages.push({ code: stage, name: stageName });
    }
  }
  return stages;
}

/** The filters of the home page of a language: « Tout », then one per stage. */
export function stageFilters(
  stages: Stage[],
  active: Stage | undefined,
  language: Language,
): { label: string; tabs: FilterTab[] } {
  const texts = messagesOf(language).articles;
  return {
    label: texts.stages,
    tabs: [
      { label: texts.all, href: homePathOf(language), current: !active },
      ...stages.map(stage => ({
        label: stage.name,
        href: stagePath(stage.code, language),
        current: stage.code === active?.code,
      })),
    ],
  };
}
