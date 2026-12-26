/**
 * The texts of the road trips and of their photos (RTRIP-01 to GAL-05), in French, and the terms of use of the photos,
 * which stay French in every language (DEC-303). `travels.en.ts` has the same shape in English.
 */
import type { LegalPage } from './legal.fr';

export const travelMessages = {
  roadtrips: {
    title: 'Photos des sorties',
    // DEC-282: search-oriented <title> for /road-trips while keeping the menu and page heading unchanged.
    metaTitle: 'Road trips en voiture aménagée',
    description:
      'Les road trips en voiture aménagée de Cédric, en France métropolitaine : les nuits, les paysages, les étapes et le matériel du voyage.',
    intro:
      'Mes sorties en voiture aménagée, racontées en photos : où je suis allé, combien de nuits, et ce qui a servi.',
    empty: 'Les premiers road trips arrivent bientôt. En attendant, la vie nomade vous attend.',
    emptyLink: 'Lire les articles sur la vie nomade',
    nights: (count: number) => (count <= 1 ? `${count} nuit` : `${count} nuits`),
  },
  roadtrip: {
    // DEC-334: the button under the cover, back to the list of the road trips.
    back: 'Revenir aux photos des sorties',
    story: 'Le récit',
    photos: 'Les photos',
    // DEC-264: the previous and the next road trip, between the title and the cover.
    neighbours: 'Sorties voisines',
    fallbackDescription: (title: string, period: string) =>
      `${title} : un road trip en voiture aménagée, ${period}, raconté en photos.`,
  },
  photos: {
    copyright: (author: string) => `© ${author}, Ma Voiture Aménagée. Tous droits réservés.`,
  },
  // GAL-05: the slideshow of the photos of a road trip.
  slideshow: {
    label: 'Diaporama des photos',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Fermer le diaporama',
    previous: 'Photo précédente',
    next: 'Photo suivante',
    // PHOTO-01: the page of the photo, from the slideshow.
    page: 'Voir la fiche de la photo',
  },
  // PHOTO-01 to PHOTO-07, DEC-294: the page of a photo of a road trip.
  photo: {
    // DEC-334: the button under the photo, back to its road trip.
    back: 'Revenir à la sortie',
    description: (story: string | null, alt: string, period: string) =>
      story ? firstSentences(story) : `${alt}. Photo prise en ${period}, en voiture aménagée.`,
    period: 'Prise en',
    place: 'Lieu',
    vehicle: 'Voiture aménagée',
    roadtrip: 'La sortie',
    previous: 'Photo précédente',
    next: 'Photo suivante',
    neighbours: 'Photos de la sortie',
    caution: (subject: string) => `⚠ À ne pas reproduire : ${subject}.`,
    cautionLink: 'Lire pourquoi, et ce que l’on fait à la place',
    products: 'Le matériel de la sortie',
    siblings: 'Les autres photos de la sortie',
    terms: 'Conditions d’utilisation des photos',
  },
};

/** DEC-303: the shape of the texts of the travels of every language. */
export type TravelMessages = typeof travelMessages;

/** The start of the story of a photo for its description, at most 160 characters, cut at the end of a sentence. */
export function firstSentences(story: string): string {
  const text = story.replaceAll(/\s+/g, ' ').trim();
  if (text.length <= 160) return text;
  const cut = text.slice(0, 160);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return end > 60 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/** GAL-04: the terms of use of the photos, the page that the `license` of their `ImageObject` names. */
export const PHOTO_TERMS: LegalPage = {
  title: 'Conditions d’utilisation des photos',
  description:
    'Les photos de Ma Voiture Aménagée sont celles de son auteur, tous droits réservés : comment demander à en utiliser une.',
  updated: 'Dernière mise à jour : 26 décembre 2026',
  body: `
## Des photos de l'auteur

Les photos des road trips sont prises par Cédric, l'auteur du site, lors de ses voyages en voiture aménagée. Elles sont protégées par le droit d'auteur : **tous droits réservés**.

## Des illustrations faites par une IA

Les illustrations des fiches, elles, sont générées par une intelligence artificielle pour Ma Voiture Aménagée : ce ne sont pas des photos de l'auteur. Pour en utiliser une, la demande est la même que pour une photo.

## Ce qui n'est pas permis sans accord

Les copier, les publier sur un autre site, un réseau social ou un support imprimé, les modifier ou les utiliser à des fins commerciales demande l'accord écrit de l'auteur. Un lien vers la page d'un road trip reste toujours permis.

## Demander une utilisation

Pour utiliser une photo, écrivez par la page [Contact](/contact), en précisant la photo (le road trip où elle paraît), l'usage prévu et le support. L'auteur répond à chaque demande.
`,
};
