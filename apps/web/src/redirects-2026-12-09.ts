/**
 * DEC-309: the addresses that the Search Console of 2026-12-09 still showed. Each news article withdrawn by DEC-242
 * goes to the numbered guide of its topic rather than to the home page (Google may read a redirection to a general page
 * as a soft 404), and an address under /blog/ that the site never had, cited elsewhere, goes to the guide of its topic.
 * Read by `next.config.ts`, before the generic rule of /actualites/:code.
 */
// One redirection per line, kept so by Prettier.
// prettier-ignore
export const SEARCH_CONSOLE_REDIRECTS: { source: string; destination: string }[] = [
  { source: '/actualites/allos-route-du-lac-fermee-le-soir', destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture' },
  { source: '/actualites/cols-des-alpes-fermes-pour-l-hiver', destination: '/guides-pratiques/bivouac-montagne' },
  { source: '/actualites/communes-encadrent-stationnement-vehicules-amenages', destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture' },
  { source: '/actualites/contamines-montjoie-bivouac-encadre', destination: '/guides-pratiques/trouver-ou-dormir-en-voiture' },
  { source: '/actualites/gardanne-camping-sauvage-vehicules-amenages', destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture' },
  { source: '/actualites/mazeres-stationnement-vehicules-amenages', destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture' },
  { source: '/actualites/merignac-bois-du-burck-camping-interdit', destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture' },
  { source: '/actualites/vannes-stationnement-de-nuit-vehicules-amenages', destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture' },
  { source: '/blog/anti-buee-ventilation-nuit-voiture', destination: '/guides-pratiques/buee-voiture' },
];
