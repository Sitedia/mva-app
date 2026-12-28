/**
 * The points to correct of « Vérifier mon aménagement » (CHECK-02, DEC-418): how serious each is, and its lesson of the
 * base documentaire, null until it is written. They follow `fix_points` of the ontology of the corpus; a point whose
 * source is still to be read (B6, C6, E11, F4, F6, G2, G3, H1, H2) isn't here. B1 also covers the belts removed (B2).
 */

/** The most serious first: the order of the result. */
export const SEVERITIES = ['danger', 'important', 'notice'] as const;
export type Severity = (typeof SEVERITIES)[number];

type FixPoint = { severity: Severity; lesson: string | null };

const danger = (lesson: string | null = null): FixPoint => ({ severity: 'danger', lesson });
const important = (lesson: string | null = null): FixPoint => ({ severity: 'important', lesson });
const notice = (): FixPoint => ({ severity: 'notice', lesson: null });

export const FIX_POINTS = {
  A1: danger('planche-de-bois-dans-la-voiture'),
  A2: danger('les-caissons-en-voiture-en-detail'),
  A3: danger(),
  A4: danger(),
  A5: danger(),
  B1: danger(),
  B3: danger(),
  B4: important(),
  B5: important(),
  B7: danger('airbags-et-amenagement-de-la-voiture'),
  B9: important(),
  B10: danger(),
  C1: important(),
  C2: important(),
  C3: important(),
  C4: important(),
  C5: important('charge-utile-et-poids-en-voiture-amenagee'),
  D1: important('vitres-teintees-en-voiture'),
  D2: important(),
  D3: important(),
  D4: danger(),
  D6: notice(),
  D7: important(),
  E1: danger(),
  E2: important(),
  E3: danger('se-chauffer-en-voiture-sans-monoxyde-de-carbone'),
  E4: danger('monoxyde-de-carbone-et-moteur-au-ralenti'),
  E5: danger(),
  E6: danger(),
  E7: danger(),
  E8: danger(),
  E9: danger(),
  E10: danger(),
  F1: danger(),
  F2: important(),
  F3: important(),
  F5: important(),
  G1: notice(),
  G4: important('reglementation-amenagement-voiture'),
  G5: notice(),
  I1: danger(),
  I2: important(),
} satisfies Record<string, FixPoint>;

export type PointCode = keyof typeof FIX_POINTS;

export function isPoint(choice: string): choice is PointCode {
  return Object.hasOwn(FIX_POINTS, choice);
}
