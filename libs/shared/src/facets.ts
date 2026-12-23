/**
 * The path by facets (FAC-01 to FAC-08, DEC-290): the index of the facets that the corpus builds and the administrator
 * ingests (`python scripts/sync_rag.py --facets` of mva-documents), and the sheet of situation that `retrieve` computes
 * from it: the situation of the reader (season, number of persons, budget…), the solutions kept and left aside with
 * their reason, the decisions of the question, and the one precision to ask the reader. The keys of the sheet are
 * French, as in the context of the chat, and equal to those of `facet_model.py`, the reference of the path.
 */
import { z } from 'zod';
import { kebabCode } from './codes';

const text = z.string().max(2000);
const words = z.array(z.string().max(300)).max(400);
const relation = z.enum(['CONVIENT_A', 'DECONSEILLE_POUR']);
const shortName = z.string().max(64);
const propertyValue = z.string().max(300);
const floorLevel = z.strictObject({ level: z.number().int(), proof: text });
const makingPiece = z.strictObject({ code: kebabCode, reason: text });

const facetValue = z.strictObject({
  within: kebabCode.optional(),
  triggers: words.optional(),
  exclude: words.optional(),
  temperatureMax: z.number().int().optional(),
  temperatureMin: z.number().int().optional(),
  daysMin: z.number().int().optional(),
  daysMax: z.number().int().optional(),
});

const facet = z.strictObject({
  label: z.string().max(200),
  ask: z.boolean(),
  property: z.string().max(64).nullable(),
  values: z.record(kebabCode, facetValue),
});

const rubric = z.strictObject({
  facet: z.string().max(64).nullable(),
  direction: z.enum(['up', 'down']),
  ceilingGap: z.number().int().nullable(),
  tooHigh: text,
  legend: z.array(text).max(20),
  required: z.record(kebabCode, z.number().int()),
});

const level = z.strictObject({
  level: z.number().int(),
  proof: text,
  kind: z.enum(['limite', 'atteint']),
});

const entity = z.strictObject({
  name: z.string().max(300),
  type: z.string().max(64),
  parents: z.array(kebabCode).max(50).optional(),
  productOf: z.array(kebabCode).max(200).optional(),
  situations: z.array(kebabCode).max(50).optional(),
  words: words.optional(),
  advice: z.record(kebabCode, z.strictObject({ relation, reason: text })).optional(),
  levels: z.record(z.string().max(64), level).optional(),
  floors: z.record(shortName, floorLevel).optional(),
  making: z.record(shortName, z.array(makingPiece).max(100)).optional(),
  tips: z.array(text).max(100).optional(),
  properties: z.record(shortName, propertyValue).optional(),
  decision: z
    .strictObject({
      question: z.string().max(500),
      options: z.array(kebabCode).max(300),
      criteria: z.array(shortName).max(30),
      ceilings: z.array(shortName).max(10),
    })
    .optional(),
  provenance: z
    .strictObject({
      own: z.array(text).max(100),
      others: z.array(text).max(300),
      sources: z.boolean(),
    })
    .optional(),
});

/** FAC-01: the index of the facets, replaced as a whole. */
export const ingestFacetsInput = z.strictObject({
  fingerprint: z.string().regex(/^[0-9a-f]{12}$/),
  facets: z.record(z.string().max(64), facet),
  rubrics: z.record(z.string().max(64), rubric),
  entities: z.record(kebabCode, entity),
  procedureTriggers: words,
  maxDepth: z.number().int().min(1).max(20),
});
export type IngestFacetsInput = z.infer<typeof ingestFacetsInput>;
export type FacetIndex = IngestFacetsInput;
export type IngestFacetsAnswer = { fingerprint: string; count: number };

/** FAC-02: the situation of the reader: the values of each facet that the question says. */
export type Situation = Record<string, string[]>;

export type KeptSolution = {
  code: string;
  nom: string;
  convient: Record<string, string>;
  sans_avis: string[];
};

export type DroppedSolution = {
  code: string;
  nom: string;
  pour: string;
  raison: string;
  par: string[];
};

export type ProcedurePiece = {
  code: string;
  nom: string;
  raison: string;
  ecarte?: { pour: string; raison: string };
};

export type ProcedureMethod = {
  code: string;
  nom: string;
  astuces: string[];
  materiaux: ProcedurePiece[];
  fixations: ProcedurePiece[];
  outils: ProcedurePiece[];
};

export type DecisionOption = {
  code: string;
  nom: string;
  confiance: 'haute' | 'moyenne' | 'basse';
  appui: string;
  convient?: string[];
  niveaux?: Record<string, number>;
  niveau_non_prouve?: boolean;
  niveau_inconnu?: boolean;
  pour?: string;
  raison?: string;
  niveau?: number;
  demande?: number;
  plancher?: number;
  deduit?: boolean;
};

export type Precision = { facette: string; precision: string };

export type DecisionSheet = {
  code: string;
  question: string;
  criteres: string[];
  retenues: DecisionOption[];
  ecartees: DecisionOption[];
  a_demander: Precision | null;
};

/** FAC-03: the sheet of situation of one question. */
export type SituationSheet = {
  situation: Situation;
  lieu: Record<string, string>;
  retenus: KeptSolution[];
  ecartes: DroppedSolution[];
  procedure: ProcedureMethod[];
  decisions: DecisionSheet[];
  a_demander: Precision[];
  /**
   * FAC-07, DEC-292: in the chat, every criterion of the decisions that the situation doesn't say yet, in their order:
   * Léo asks them one by one before advising an option. Absent from the sheet of `retrieve`.
   */
  a_preciser?: Precision[];
};
