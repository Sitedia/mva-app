/**
 * DEC-332: the guides of former versions of the site that the Search Console of 2026-12-14 still showed, each to the
 * numbered guide of its topic. The generic rules of /articles/:code and /retours-experience/:code sent them to a guide
 * that doesn't exist (404). Read by `next.config.ts` with the articles withdrawn by DEC-242, for every former prefix.
 */
// One redirection per line, kept so by Prettier.
// prettier-ignore
export const FORMER_GUIDES: { source: string; destination: string }[] = [
  { source: '/guides-pratiques/amenagement-reversible', destination: '/guides-pratiques/amenager-sa-voiture-pour-dormir' },
  { source: '/guides-pratiques/eclairage-voiture-ambiance', destination: '/guides-pratiques/eclairage-camping-voiture' },
  { source: '/guides-pratiques/glaciere-12v', destination: '/guides-pratiques/choisir-glaciere' },
  { source: '/guides-pratiques/isolation-thermique-intimite', destination: '/guides-pratiques/installer-occultants' },
  { source: '/guides-pratiques/pont-de-banquette-arriere', destination: '/guides-pratiques/pont-de-siege' },
  { source: '/guides-pratiques/rideau-de-separation', destination: '/guides-pratiques/installer-occultants' },
  { source: '/guides-pratiques/sacs-et-rangement-coffre', destination: '/guides-pratiques/optimiser-rangement-voiture' },
  { source: '/guides-pratiques/station-electrique-nomade', destination: '/guides-pratiques/station-electrique' },
];
