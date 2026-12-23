/**
 * The path by facets (FAC-01 to FAC-06, DEC-290): the sheet of situation equals that of `facet_model.py`, the
 * reference of mva-documents, on its 67 questions (fixtures/facets-index.json and facets-sheets.json, written by
 * `python scripts/facet_model.py --index` and `--fixture`); the ingestion of the index; the reading by the model when
 * the words read nothing.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ProblemError, type FacetIndex, type SituationSheet } from '@mva/shared';
import { readEvents } from '../src/firestore/events.js';
import { forgetFacetIndex, readFacetIndex } from '../src/firestore/facets.js';
import { pendingPrecisions } from '../src/knowledge/facet-precisions.js';
import { buildSheet } from '../src/knowledge/facet-sheet.js';
import { questionNumbers, normalize } from '../src/knowledge/facet-words.js';
import { readSituationWithModel } from '../src/knowledge/read-situation-with-model.js';
import * as ingestFacets from '../src/operations/ingest-facets.js';
import { state } from './fake-clients.js';
import { rejectionOf } from './fixtures.js';

const ADMINISTRATOR = { actor: 'ADMINISTRATOR' as const };

function readFixture(name: string): unknown {
  return JSON.parse(readFileSync(new URL(`fixtures/${name}`, import.meta.url), 'utf8'));
}

const index = readFixture('facets-index.json') as FacetIndex;
const cases = readFixture('facets-sheets.json') as {
  question: string;
  anchors: string[];
  sheet: SituationSheet;
}[];

describe('the sheet of situation', () => {
  it.each(cases.map(item => [item.question, item] as const))('FAC-03: %s', (_question, item) => {
    expect(buildSheet(index, item.question, item.anchors)).toEqual(item.sheet);
  });

  it('FAC-02: reads the temperatures and the durations', () => {
    expect(questionNumbers(normalize('Une nuit à moins 12 degrés pendant deux semaines'))).toEqual({
      temperatures: [-12],
      days: 14,
    });
    expect(questionNumbers(normalize('Il fera -5°C puis 32 °C, trois jours'))).toEqual({
      temperatures: [-5, 32],
      days: 3,
    });
  });
});

/** FAC-07: the facets that a question about the sleeping bag still has to ask. */
function facetsOf(question: string): string[] {
  return pendingPrecisions(index, buildSheet(index, question, ['sac-de-couchage'])).map(
    item => item.facette,
  );
}

describe('the precisions asked before advising', () => {
  it('FAC-07: a choice asks every criterion of its decision that the reader did not tell', () => {
    expect(facetsOf('Quel duvet choisir ?')).toEqual(['saison', 'personnes', 'budget']);
  });

  it('FAC-07: the messages of the conversation tell the criteria one by one', () => {
    expect(facetsOf('Quel duvet choisir ? En hiver')).toEqual(['personnes', 'budget']);
  });
});

describe('ingest-facets', () => {
  it('FAC-01: replaces the index, which the retrieval reads', async () => {
    const answer = await ingestFacets.execute(index, ADMINISTRATOR);
    expect(answer.fingerprint).toBe(index.fingerprint);
    forgetFacetIndex();
    const stored = await readFacetIndex();
    expect(stored?.fingerprint).toBe(index.fingerprint);
    const journal = await readEvents({ limit: 10, types: ['FacetsIngestedEvent'] });
    expect(journal.items).toHaveLength(1);
  });

  it('FAC-01: an option of a decision outside the index is refused', async () => {
    const [code, entity] = Object.entries(index.entities).find(([, item]) => item.decision)!;
    const broken = {
      ...index,
      entities: {
        ...index.entities,
        [code]: { ...entity, decision: { ...entity.decision!, options: ['option-inconnue'] } },
      },
    };
    const error = await rejectionOf(ingestFacets.execute(broken, ADMINISTRATOR));
    expect(error).toBeInstanceOf(ProblemError);
    expect((error as ProblemError).definition.code).toBe('VALIDATION_FAILED');
  });
});

describe('the reading by the model', () => {
  it('FAC-05: keeps only the values of the facets that the reader can be asked', async () => {
    const [facet, rule] = Object.entries(index.facets).find(([, item]) => item.ask)!;
    const value = Object.keys(rule.values)[0]!;
    state.generations.push({ text: JSON.stringify({ values: [value, 'valeur-inventee'] }) });
    const read = await readSituationWithModel(index, 'Une question sans mot de situation');
    expect(read).toEqual({ [facet]: [value] });
  });

  it('FAC-05: a failing model gives no situation', async () => {
    state.generations.push({ failure: 'unavailable' });
    expect(await readSituationWithModel(index, 'Une question')).toEqual({});
  });
});
