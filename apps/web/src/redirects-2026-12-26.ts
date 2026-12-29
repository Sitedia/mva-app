/**
 * DEC-405: the addresses that the Search Console of 2026-12-26 still showed as not found, each to the page of its topic:
 * the pages of the first versions of the site, and the notions of the knowledge base whose text is now in a lesson or in
 * the sheet of a car. An address with no page of its topic (a font of an earlier build, `/page/0`, the sign-in pages)
 * stays a 404: a redirection to a general page is read as one anyway. Read by `next.config.ts`.
 */
// One redirection per line, kept so by Prettier.
// prettier-ignore
const FORMER_PAGES: { source: string; destination: string }[] = [
  { source: '/articles/glaciere-electrique-sencor-22l', destination: '/guides-pratiques/choisir-glaciere' },
  { source: '/guides-pratiques/glaciere-electrique-sencor-22l', destination: '/guides-pratiques/choisir-glaciere' },
  { source: '/blog/legalite-bivouac-voiture-france', destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture' },
  { source: '/blog/toilettes-seches-en-voiture-sans-odeur', destination: '/guides-pratiques/toilettes-voiture-amenagee' },
  { source: '/blog/tuto-pont-de-siege-arriere', destination: '/guides-pratiques/pont-de-siege' },
  { source: '/journal', destination: '/' },
  { source: '/journal/suv', destination: '/guides-pratiques/dormir-dans-un-suv-ou-un-monospace' },
  { source: '/journal/winter', destination: '/guides-pratiques/se-chauffer-en-hiver' },
  { source: '/journal/water', destination: '/guides-pratiques/gestion-eau' },
  { source: '/journal/battery', destination: '/guides-pratiques/gestion-energie-electrique' },
  { source: '/selection-materiel', destination: '/tests-materiel/amazon' },
  { source: '/selection-materiel/powerstation', destination: '/guides-pratiques/station-electrique' },
  { source: '/selection-materiel/seat-bridge', destination: '/guides-pratiques/pont-de-siege' },
  { source: '/selection-materiel/sunshade', destination: '/guides-pratiques/installer-occultants' },
  { source: '/selections/selection-decathlon-cuisine-de-coffre', destination: '/tests-materiel/decathlon' },
  { source: '/selections/selection-decathlon-rangement', destination: '/tests-materiel/decathlon' },
  { source: '/sorties/pyrenees-lac-de-gaube', destination: '/road-trips' },
  { source: '/sorties/vercors-mont-aiguille', destination: '/road-trips' },
  { source: '/sorties/etretat-cote-albatre', destination: '/road-trips' },
  { source: '/mes-experiences', destination: '/road-trips' },
  { source: '/home', destination: '/' },
  { source: '/guide-pratique', destination: '/fiches-pratiques' },
  { source: '/guide-du-debutant', destination: '/guides-pratiques/premiere-nuit-en-voiture' },
  { source: '/philosophie', destination: '/guides-pratiques/zone-grise' },
  { source: '/privacy', destination: '/confidentialite' },
  { source: '/questions-reponses', destination: '/creer-mon-amenagement' },
  { source: '/espace-professionnel', destination: '/qui-suis-je' },
  { source: '/liste-materiel-pour-dormir-dans-sa-voiture', destination: '/guides-pratiques/checklist-materiel' },
  { source: '/materiel-avance-pour-dormir-dans-sa-voiture', destination: '/guides-pratiques/equipement-complet-road-trip' },
  { source: '/choisir-son-sac-de-couchage', destination: '/savoir/choisir-la-forme-et-le-garnissage-de-son-sac-de-couchage' },
  { source: '/nourriture-car-camping', destination: '/guides-pratiques/cuisiner-camping-voiture' },
  { source: '/vetements-car-camping', destination: '/savoir/quels-vetements-emporter-en-voiture-amenagee' },
  { source: '/sacs-poubelle-car-camping', destination: '/savoir/dechets-et-respect-des-lieux-en-voiture' },
  { source: '/charte-de-bonne-conduite', destination: '/savoir/dechets-et-respect-des-lieux-en-voiture' },
  { source: '/amenager-voiture-assurances', destination: '/guides-pratiques/zone-grise' },
  { source: '/amenager-voiture-pour-y-dormir', destination: '/guides-pratiques/amenager-sa-voiture-pour-dormir' },
  { source: '/occultants', destination: '/guides-pratiques/installer-occultants' },
  { source: '/booster-demarrage', destination: '/guides-pratiques/economiser-batterie-de-la-voiture' },
  { source: '/dormir-dans-voiture-loi-2026', destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture' },
];

// The page that now holds the text of a notion, by the former code of the notion.
// prettier-ignore
const FORMER_NOTIONS: Record<string, string> = {
  'piste-forestiere': '/savoir/pistes-forestieres-et-chemins-ruraux',
  'fourriere': '/savoir/controle-amende-et-fourriere-en-voiture',
  'erreur-de-debutant': '/savoir/la-premiere-nuit-en-voiture-en-detail',
  'tenue-de-pluie': '/savoir/quels-vetements-emporter-en-voiture-amenagee',
  'route-barree': '/savoir/la-montagne-en-voiture-en-detail',
  'bruit-des-appareils': '/savoir/bruit-la-nuit-en-voiture',
  'charge-de-toit': '/savoir/coffre-de-toit-et-materiel-de-sport',
  'adresse-postale': '/savoir/vivre-sans-logement-dans-sa-voiture',
  'parking-d-hotel': '/savoir/la-premiere-nuit-en-voiture-en-detail',
  'modularite-interieure': '/savoir/plancher-plat-et-sieges-rabattables',
  'tarp': '/savoir/le-hayon-abri-et-cuisine-en-voiture',
  'lampe-de-camping': '/savoir/eclairage-en-voiture-en-detail',
  'meuble-lateral': '/savoir/les-caissons-en-voiture-en-detail',
  'source-chaude': '/savoir/sources-chaudes-et-baignade-sauvage',
  'route-forestiere': '/savoir/routes-forestieres-chemins-ruraux-et-barrieres',
  'matelas-autogonflant': '/savoir/quel-matelas-pour-dormir-en-voiture',
  'survivalisme': '/savoir/autonomie-en-voiture-amenagee',
  'humidite': '/savoir/condensation-et-humidite-en-voiture',
  'peage': '/savoir/consommation-de-carburant-en-road-trip',
  'mousse-decoupee': '/savoir/quel-matelas-pour-dormir-en-voiture',
  'lingettes': '/savoir/toilette-en-voiture-en-detail',
  'glaciere-bi-zone': '/savoir/glaciere-electrique-ou-a-compression-en-voiture',
  'stationnement-payant': '/savoir/stationnement-en-ville-et-crit-air',
  'rallonge-de-matelas': '/savoir/le-couchage-plat-en-voiture-en-detail',
  'matelas': '/savoir/le-matelas-en-voiture-en-detail',
  'auvent-et-barnum': '/savoir/auvent-barnum-et-tente-de-hayon',
  'bord-de-mer': '/savoir/dormir-en-voiture-au-bord-de-mer',
  'peugeot-3008-2': '/guides-pratiques/peugeot-3008-2',
  'fiat-doblo-2': '/guides-pratiques/fiat-doblo-2',
  'renault-scenic-3': '/guides-pratiques/renault-scenic-3',
  'tesla-model-y': '/guides-pratiques/tesla-model-y',
};

export const NOT_FOUND_REDIRECTS = [
  ...FORMER_PAGES,
  // The two prefixes, so that the older one arrives in one step.
  ...Object.entries(FORMER_NOTIONS).flatMap(([code, destination]) =>
    ['/savoir/', '/base-de-connaissances/'].map(prefix => ({
      source: `${prefix}${code}`,
      destination,
    })),
  ),
];
