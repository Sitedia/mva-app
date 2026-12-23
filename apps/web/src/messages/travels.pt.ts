/**
 * The texts of the road trips and of their photos (RTRIP-01 to GAL-05), in European Portuguese (DEC-323), in the
 * shape of the French ones.
 */
import { firstSentences, type TravelMessages } from './travels.fr';

/** The Portuguese plural: 1 noite, 2 noites. */
function plural(count: number, one: string, many: string): string {
  return count === 1 ? `${count} ${one}` : `${count} ${many}`;
}

export const travelMessages: TravelMessages = {
  roadtrips: {
    title: 'Fotos das saídas',
    metaTitle: 'Road trips num carro camperizado',
    description:
      'Os road trips do Cédric num carro camperizado por França: noites, paisagens, etapas e o equipamento de cada saída.',
    intro:
      'As minhas saídas num carro camperizado, contadas em fotos: onde, quantas noites e com que equipamento.',
    empty: 'Os primeiros road trips chegam em breve. Entretanto, a vida na estrada espera por si.',
    emptyLink: 'Ler os artigos sobre a vida na estrada',
    nights: (count: number) => plural(count, 'noite', 'noites'),
  },
  roadtrip: {
    // DEC-334: the button under the cover, back to the list of the road trips.
    back: 'Voltar às fotos das saídas',
    story: 'O relato',
    photos: 'As fotos',
    neighbours: 'Outras saídas',
    fallbackDescription: (title: string, period: string) =>
      `${title}: road trip num carro camperizado, ${period}, contado em fotos.`,
  },
  photos: {
    copyright: (author: string) =>
      `© ${author}, O meu carro camperizado. Todos os direitos reservados.`,
  },
  slideshow: {
    label: 'Apresentação de fotos',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Fechar a apresentação',
    previous: 'Foto anterior',
    next: 'Foto seguinte',
    page: 'Ver a página da foto',
  },
  photo: {
    // DEC-334: the button under the photo, back to its road trip.
    back: 'Voltar à saída',
    description: (story: string | null, alt: string, period: string) =>
      story ? firstSentences(story) : `${alt}. Foto tirada em ${period}, num carro camperizado.`,
    period: 'Tirada em',
    place: 'Local',
    vehicle: 'Carro camperizado',
    roadtrip: 'A saída',
    previous: 'Foto anterior',
    next: 'Foto seguinte',
    neighbours: 'As fotos da saída',
    caution: (subject: string) => `⚠ Não reproduzir: ${subject}.`,
    cautionLink: 'Ler porquê e o que fazer em vez disso',
    products: 'O equipamento da saída',
    siblings: 'As outras fotos da saída',
    terms: 'Condições de utilização das fotos (em francês)',
  },
};
