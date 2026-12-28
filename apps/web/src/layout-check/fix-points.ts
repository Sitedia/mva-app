/**
 * The points to correct of « Vérifier mon aménagement » (CHECK-02, DEC-418): how serious each is, and its lesson of the
 * base documentaire. They follow `fix_points` of the ontology of the corpus; a point whose
 * source is still to be read (B6, C6, E11, F4, F6, G2, G3, H1, H2) isn't here. B1 also covers the belts removed (B2).
 */

/** The most serious first: the order of the result. */
export const SEVERITIES = ['danger', 'important', 'notice'] as const;
export type Severity = (typeof SEVERITIES)[number];

type FixPoint = { severity: Severity; lesson: string };

const danger = (lesson: string): FixPoint => ({ severity: 'danger', lesson });
const important = (lesson: string): FixPoint => ({ severity: 'important', lesson });
const notice = (lesson: string): FixPoint => ({ severity: 'notice', lesson });

export const FIX_POINTS = {
  A1: danger('planche-de-bois-dans-la-voiture'),
  A2: danger('les-caissons-en-voiture-en-detail'),
  A3: danger('attacher-une-charge-lourde-dans-sa-voiture'),
  A4: danger('rangement-au-plafond-et-aux-sieges-en-voiture'),
  A5: danger('attacher-une-charge-lourde-dans-sa-voiture'),
  B1: danger('demonter-la-banquette-ou-la-cloison'),
  B3: danger('ceintures-et-ancrages-dans-une-voiture-amenagee'),
  B4: important('demonter-la-banquette-ou-la-cloison'),
  B5: important('demonter-la-banquette-ou-la-cloison'),
  B7: danger('airbags-et-amenagement-de-la-voiture'),
  B9: important('le-pont-de-siege-en-detail'),
  B10: danger('ceintures-et-ancrages-dans-une-voiture-amenagee'),
  C1: important('chargement-et-repartition-des-masses'),
  C2: important('poids-d-un-cote-ou-a-l-arriere-de-la-voiture'),
  C3: important('poids-d-un-cote-ou-a-l-arriere-de-la-voiture'),
  C4: important('coffre-de-toit-et-materiel-de-sport'),
  C5: important('charge-utile-et-poids-en-voiture-amenagee'),
  D1: important('vitres-teintees-en-voiture'),
  D2: important('vue-arriere-dans-une-voiture-amenagee'),
  D3: important('rideau-de-separation-en-voiture'),
  D4: danger('garder-libre-le-poste-de-conduite'),
  D6: notice('chargement-et-porte-velo-avant-de-rouler'),
  D7: important('chargement-et-porte-velo-avant-de-rouler'),
  E1: danger('le-rechaud-en-voiture-en-detail'),
  E2: important('le-rechaud-en-voiture-en-detail'),
  E3: danger('se-chauffer-en-voiture-sans-monoxyde-de-carbone'),
  E4: danger('monoxyde-de-carbone-et-moteur-au-ralenti'),
  E5: danger('chauffage-de-la-voiture-la-nuit'),
  E6: danger('transporter-une-cartouche-de-gaz-en-voiture'),
  E7: danger('transporter-une-cartouche-de-gaz-en-voiture'),
  E8: danger('aeration-de-la-voiture-en-detail'),
  E9: danger('dormir-a-trois-ou-a-mobilite-reduite-en-voiture'),
  E10: danger('coupure-de-courant-et-evacuation-en-voiture'),
  F1: danger('batterie-sans-fusible-en-voiture'),
  F2: important('le-convertisseur-et-la-gamelle-chauffante-12-v'),
  F3: important('batterie-sans-fusible-en-voiture'),
  F5: important('se-chauffer-en-voiture-sans-monoxyde-de-carbone'),
  G1: notice('zone-grise-de-l-amenagement-en-detail'),
  G4: important('reglementation-amenagement-voiture'),
  G5: notice('demonter-la-banquette-ou-la-cloison'),
  I1: danger('la-securite-de-nuit-en-voiture-en-detail'),
  I2: important('ceintures-et-ancrages-dans-une-voiture-amenagee'),
} satisfies Record<string, FixPoint>;

export type PointCode = keyof typeof FIX_POINTS;

export function isPoint(choice: string): choice is PointCode {
  return Object.hasOwn(FIX_POINTS, choice);
}
