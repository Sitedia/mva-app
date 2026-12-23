/**
 * The texts of the road trips and of their photos (RTRIP-01 to GAL-05), in Spanish (DEC-303), in the shape of the
 * French ones.
 */
import { firstSentences, type TravelMessages } from './travels.fr';

export const travelMessages: TravelMessages = {
  roadtrips: {
    title: 'Fotos de las salidas',
    metaTitle: 'Road trips en coche camperizado',
    description:
      'Los road trips de Cédric en coche camperizado, por la Francia metropolitana: las noches, los paisajes, las etapas y el equipo de cada viaje.',
    intro:
      'Mis viajes en coche camperizado, contados en fotos: adónde fui, cuántas noches y qué usé.',
    empty: 'Los primeros road trips llegarán pronto. Mientras tanto, la vida nómada te espera.',
    emptyLink: 'Leer los artículos sobre la vida nómada',
    nights: (count: number) => (count <= 1 ? `${count} noche` : `${count} noches`),
  },
  roadtrip: {
    // DEC-334: the button under the cover, back to the list of the road trips.
    back: 'Volver a las fotos de las salidas',
    story: 'El relato',
    photos: 'Las fotos',
    neighbours: 'Viajes cercanos',
    fallbackDescription: (title: string, period: string) =>
      `${title}: un road trip en coche camperizado, ${period}, contado en fotos.`,
  },
  photos: {
    copyright: (author: string) =>
      `© ${author}, Mi coche camperizado. Todos los derechos reservados.`,
  },
  slideshow: {
    label: 'Presentación de fotos',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Cerrar la presentación',
    previous: 'Foto anterior',
    next: 'Foto siguiente',
    page: 'Ver la página de la foto',
  },
  photo: {
    // DEC-334: the button under the photo, back to its road trip.
    back: 'Volver al viaje',
    description: (story: string | null, alt: string, period: string) =>
      story ? firstSentences(story) : `${alt}. Foto tomada en ${period}, en coche camperizado.`,
    period: 'Tomada en',
    place: 'Lugar',
    vehicle: 'Coche camperizado',
    roadtrip: 'El viaje',
    previous: 'Foto anterior',
    next: 'Foto siguiente',
    neighbours: 'Fotos del viaje',
    caution: (subject: string) => `⚠ No reproducir: ${subject}.`,
    cautionLink: 'Leer por qué, y qué hacer en su lugar',
    products: 'El equipo del viaje',
    siblings: 'Las otras fotos del viaje',
    terms: 'Condiciones de uso de las fotos (en francés)',
  },
};
