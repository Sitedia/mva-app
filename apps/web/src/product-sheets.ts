/**
 * DEC-448: the sheet of the need that each product serves, where the former page of its test (`/tests-materiel/<code>`,
 * DEC-339, withdrawn on 2027-01-01) leads for good. The list is closed: a new product has no page of its own.
 */
export const PRODUCT_SHEETS: Record<string, string> = {
  'assiette-decathlon-100': 'cuisiner-camping-voiture',
  'bassine-pliable-chiluxendo': 'douche-voiture-amenagee',
  'booster-batterie-nackeo-8000a': 'economiser-batterie-de-la-voiture',
  'bouilloire-vegena-500ml': 'bouilloire-electrique-portable',
  'brosse-dents-voyage-colgate': 'douche-voiture-amenagee',
  'cable-usb-c-iniu': 'equipement-complet-road-trip',
  'camera-vlog-insta360': 'equipement-complet-road-trip',
  'chaise-camping-basse-decathlon-500': 'equipement-complet-road-trip',
  'chargeur-allume-cigare-lisen': 'station-electrique',
  'chaussettes-pare-soleil-joyblossom': 'installer-occultants',
  'chiffons-fibre-carbone-vegcoo': 'buee-voiture',
  'coussin-gonflable-vide-des-pieds': 'installation-matelas',
  'couverts-spork': 'cuisiner-camping-voiture',
  'detecteur-co2-brandson': 'aerer-voiture-la-nuit',
  'eponge-silicone-sibba': 'gestion-eau',
  'jetboil-zip': 'dangers-rechaud-gaz',
  'kit-manucure-aceoce': 'douche-voiture-amenagee',
  'lampe-camping-quechua-bl40': 'eclairage-camping-voiture',
  'lampe-frontale-nitecore-nu25': 'eclairage-camping-voiture',
  'lampe-torche-klarus-xt12gt': 'eclairage-camping-voiture',
  'lingettes-biolane-eau': 'douche-voiture-amenagee',
  'litiere-chanvre-boxio': 'toilettes-voiture-amenagee',
  'matelas-gonflable-passages-de-roues': 'choisir-matelas',
  'matelas-pliable-dreamstar': 'choisir-matelas',
  'matelas-sur-mesure-sxromda': 'choisir-matelas',
  'miroir-poche-redamancy': 'douche-voiture-amenagee',
  'occultants-dacia-duster-3': 'installer-occultants',
  'oreiller-camping-quechua-ultim-comfort': 'choisir-matelas',
  'pont-de-siege-eulant': 'pont-de-siege',
  'rideau-separation-fannite': 'installer-occultants',
  'sac-a-dos-glaciere-decathlon-10l': 'choisir-glaciere',
  'sac-couchage-quechua-arpenaz-0': 'se-chauffer-en-hiver',
  'sac-courses-pliable-decathlon': 'optimiser-rangement-voiture',
  'sac-sport-pliable-decathlon-20l': 'optimiser-rangement-voiture',
  'sac-sport-pliable-decathlon-35l': 'optimiser-rangement-voiture',
  'sacs-sous-vide-enshant': 'optimiser-rangement-voiture',
  'sandales-decathlon-slap-100': 'equipement-complet-road-trip',
  'savon-multi-usages-decathlon': 'douche-voiture-amenagee',
  'serviette-microfibre-eono': 'douche-voiture-amenagee',
  'station-electrique-ecoflow-river-2-max': 'station-electrique',
  'table-camping-basse-decathlon': 'equipement-complet-road-trip',
  'tasse-inox-decathlon-500': 'cuisiner-camping-voiture',
  'toilettes-portables-hovibu': 'toilettes-voiture-amenagee',
  'trousse-double-ysjchebs': 'optimiser-rangement-voiture',
  'youclip-appuie-tete-dacia': 'optimiser-rangement-voiture',
  'youclip-crochet-dacia': 'eclairage-camping-voiture',
  'youclip-lampe-dacia': 'eclairage-camping-voiture',
};

/** DEC-448: the final address of a French rule that led to a former showroom or to the page of a product. */
export function gearDestination(destination: string): string {
  if (!destination.startsWith('/tests-materiel/')) return destination;
  const sheet = PRODUCT_SHEETS[destination.slice('/tests-materiel/'.length)];
  return sheet ? `/guides-pratiques/${sheet}` : '/tests-materiel';
}
