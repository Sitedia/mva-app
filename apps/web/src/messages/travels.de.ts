/**
 * The texts of the road trips and of their photos (RTRIP-01 to GAL-05), in German (DEC-317), in the shape of the
 * French ones.
 */
import { firstSentences, type TravelMessages } from './travels.fr';

export const travelMessages: TravelMessages = {
  roadtrips: {
    title: 'Fotos der Touren',
    metaTitle: 'Roadtrips im Mini-Camper',
    description:
      'Die Roadtrips von Cédric im ausgebauten Auto durch Frankreich: die Nächte, die Landschaften, die Etappen und die Ausrüstung jeder Reise.',
    intro:
      'Meine Reisen im ausgebauten Auto, in Fotos erzählt: wohin, wie viele Nächte und mit welcher Ausrüstung.',
    empty: 'Die ersten Roadtrips kommen bald. Bis dahin wartet das Nomadenleben auf dich.',
    emptyLink: 'Die Artikel über das Nomadenleben lesen',
    nights: (count: number) => (count <= 1 ? `${count} Nacht` : `${count} Nächte`),
  },
  roadtrip: {
    // DEC-334: the button under the cover, back to the list of the road trips.
    back: 'Zurück zu den Fotos der Touren',
    story: 'Der Bericht',
    photos: 'Die Fotos',
    neighbours: 'Ähnliche Reisen',
    fallbackDescription: (title: string, period: string) =>
      `${title}: ein Roadtrip im ausgebauten Auto, ${period}, in Fotos erzählt.`,
  },
  photos: {
    copyright: (author: string) => `© ${author}, Mein Mini-Camper. Alle Rechte vorbehalten.`,
  },
  slideshow: {
    label: 'Diashow',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Diashow schließen',
    previous: 'Vorheriges Foto',
    next: 'Nächstes Foto',
    page: 'Die Seite des Fotos ansehen',
  },
  photo: {
    // DEC-334: the button under the photo, back to its road trip.
    back: 'Zurück zur Reise',
    description: (story: string | null, alt: string, period: string) =>
      story ? firstSentences(story) : `${alt}. Foto aufgenommen im ${period}, im ausgebauten Auto.`,
    period: 'Aufgenommen im',
    place: 'Ort',
    vehicle: 'Ausgebautes Auto',
    roadtrip: 'Die Reise',
    previous: 'Vorheriges Foto',
    next: 'Nächstes Foto',
    neighbours: 'Fotos der Reise',
    caution: (subject: string) => `⚠ Nicht nachmachen: ${subject}.`,
    cautionLink: 'Lies, warum, und was du stattdessen tun kannst',
    products: 'Die Ausrüstung der Reise',
    siblings: 'Die anderen Fotos der Reise',
    terms: 'Nutzungsbedingungen der Fotos (auf Französisch)',
  },
};
