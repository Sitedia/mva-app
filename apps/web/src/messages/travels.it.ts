/**
 * The texts of the road trips and of their photos (RTRIP-01 to GAL-05), in Italian (DEC-318), in the shape of the
 * French ones.
 */
import { firstSentences, type TravelMessages } from './travels.fr';

export const travelMessages: TravelMessages = {
  roadtrips: {
    title: 'Foto dei viaggi',
    metaTitle: 'Road trip in auto camperizzata',
    description:
      "I road trip di Cédric in auto camperizzata attraverso la Francia: le notti, i paesaggi, le tappe e l'attrezzatura di ogni viaggio.",
    intro:
      'I miei viaggi in auto camperizzata, raccontati in foto: dove, quante notti e con quale attrezzatura.',
    empty: 'I primi road trip arrivano presto. Nel frattempo, la vita nomade ti aspetta.',
    emptyLink: 'Leggi gli articoli sulla vita nomade',
    nights: (count: number) => (count <= 1 ? `${count} notte` : `${count} notti`),
  },
  roadtrip: {
    // DEC-334: the button under the cover, back to the list of the road trips.
    back: 'Torna alle foto dei viaggi',
    story: 'Il racconto',
    photos: 'Le foto',
    neighbours: 'Viaggi simili',
    fallbackDescription: (title: string, period: string) =>
      `${title}: un road trip in auto camperizzata, ${period}, raccontato in foto.`,
  },
  photos: {
    copyright: (author: string) =>
      `© ${author}, La mia auto camperizzata. Tutti i diritti riservati.`,
  },
  slideshow: {
    label: 'Presentazione',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Chiudi la presentazione',
    previous: 'Foto precedente',
    next: 'Foto successiva',
    page: 'Vedi la pagina della foto',
  },
  photo: {
    // DEC-334: the button under the photo, back to its road trip.
    back: 'Torna al viaggio',
    description: (story: string | null, alt: string, period: string) =>
      story ? firstSentences(story) : `${alt}. Foto scattata a ${period}, in auto camperizzata.`,
    period: 'Scattata a',
    place: 'Luogo',
    vehicle: 'Auto camperizzata',
    roadtrip: 'Il viaggio',
    previous: 'Foto precedente',
    next: 'Foto successiva',
    neighbours: 'Foto del viaggio',
    caution: (subject: string) => `⚠ Da non imitare: ${subject}.`,
    cautionLink: 'Leggi perché, e cosa fare invece',
    products: "L'attrezzatura del viaggio",
    siblings: 'Le altre foto del viaggio',
    terms: 'Condizioni di utilizzo delle foto (in francese)',
  },
};
