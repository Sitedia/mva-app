/**
 * The texts of the road trips and of their photos (RTRIP-01 to GAL-05), in Dutch (DEC-319), in the shape of the
 * French ones.
 */
import { firstSentences, type TravelMessages } from './travels.fr';

export const travelMessages: TravelMessages = {
  roadtrips: {
    title: "Foto's van de tochten",
    metaTitle: 'Roadtrips met een omgebouwde auto',
    description:
      'De roadtrips van Cédric met zijn omgebouwde auto door Frankrijk: de nachten, de landschappen, de etappes en de uitrusting van elke tocht.',
    intro:
      "Mijn tochten met een omgebouwde auto, verteld in foto's: waar, hoeveel nachten en met welke uitrusting.",
    empty: 'De eerste roadtrips komen eraan. Intussen wacht het nomadenleven op je.',
    emptyLink: 'Lees de artikelen over het nomadenleven',
    nights: (count: number) => (count <= 1 ? `${count} nacht` : `${count} nachten`),
  },
  roadtrip: {
    // DEC-334: the button under the cover, back to the list of the road trips.
    back: "Terug naar de foto's van de tochten",
    story: 'Het verhaal',
    photos: "De foto's",
    neighbours: 'Vergelijkbare tochten',
    fallbackDescription: (title: string, period: string) =>
      `${title}: een roadtrip met een omgebouwde auto, ${period}, verteld in foto's.`,
  },
  photos: {
    copyright: (author: string) => `© ${author}, Mijn omgebouwde auto. Alle rechten voorbehouden.`,
  },
  slideshow: {
    label: 'Diavoorstelling',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'De diavoorstelling sluiten',
    previous: 'Vorige foto',
    next: 'Volgende foto',
    page: 'Bekijk de pagina van de foto',
  },
  photo: {
    // DEC-334: the button under the photo, back to its road trip.
    back: 'Terug naar de tocht',
    description: (story: string | null, alt: string, period: string) =>
      story ? firstSentences(story) : `${alt}. Foto genomen in ${period}, met een omgebouwde auto.`,
    period: 'Genomen in',
    place: 'Plaats',
    vehicle: 'Omgebouwde auto',
    roadtrip: 'De tocht',
    previous: 'Vorige foto',
    next: 'Volgende foto',
    neighbours: "Foto's van de tocht",
    caution: (subject: string) => `⚠ Niet nadoen: ${subject}.`,
    cautionLink: 'Lees waarom, en wat je beter doet',
    products: 'De uitrusting van de tocht',
    siblings: "De andere foto's van de tocht",
    terms: "Gebruiksvoorwaarden van de foto's (in het Frans)",
  },
};
