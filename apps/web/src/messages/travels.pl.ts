/**
 * The texts of the road trips and of their photos (RTRIP-01 to GAL-05), in Polish (DEC-322), in the shape of the
 * French ones.
 */
import { firstSentences, type TravelMessages } from './travels.fr';

/** The Polish plural: 1 noc, 2 to 4 noce (but 12 to 14 nocy), 5 nocy. */
function plural(count: number, one: string, few: string, many: string): string {
  if (count === 1) return `${count} ${one}`;
  const last = count % 10;
  const lastTwo = count % 100;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)
    ? `${count} ${few}`
    : `${count} ${many}`;
}

export const travelMessages: TravelMessages = {
  roadtrips: {
    title: 'Zdjęcia z wypraw',
    metaTitle: 'Road tripy autem przerobionym na kampera',
    description:
      'Road tripy Cédrica autem przerobionym na kampera po Francji: noce, krajobrazy, etapy i wyposażenie każdej wyprawy.',
    intro:
      'Moje wyprawy autem przerobionym na kampera, opowiedziane zdjęciami: gdzie, ile nocy i z jakim wyposażeniem.',
    empty: 'Pierwsze road tripy już wkrótce. Tymczasem czeka na ciebie życie w drodze.',
    emptyLink: 'Przeczytaj artykuły o życiu w drodze',
    nights: (count: number) => plural(count, 'noc', 'noce', 'nocy'),
  },
  roadtrip: {
    // DEC-334: the button under the cover, back to the list of the road trips.
    back: 'Wróć do zdjęć z wypraw',
    story: 'Opowieść',
    photos: 'Zdjęcia',
    neighbours: 'Podobne wyprawy',
    fallbackDescription: (title: string, period: string) =>
      `${title}: road trip autem przerobionym na kampera, ${period}, opowiedziany zdjęciami.`,
  },
  photos: {
    copyright: (author: string) =>
      `© ${author}, Mój samochód do spania. Wszelkie prawa zastrzeżone.`,
  },
  slideshow: {
    label: 'Pokaz slajdów',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Zamknij pokaz slajdów',
    previous: 'Poprzednie zdjęcie',
    next: 'Następne zdjęcie',
    page: 'Zobacz stronę zdjęcia',
  },
  photo: {
    // DEC-334: the button under the photo, back to its road trip.
    back: 'Wróć do wyprawy',
    description: (story: string | null, alt: string, period: string) =>
      story
        ? firstSentences(story)
        : `${alt}. Zdjęcie zrobione: ${period}, autem przerobionym na kampera.`,
    period: 'Zrobione',
    place: 'Miejsce',
    vehicle: 'Auto przerobione na kampera',
    roadtrip: 'Wyprawa',
    previous: 'Poprzednie zdjęcie',
    next: 'Następne zdjęcie',
    neighbours: 'Zdjęcia z wyprawy',
    caution: (subject: string) => `⚠ Nie powtarzaj tego: ${subject}.`,
    cautionLink: 'Przeczytaj dlaczego i co robić zamiast tego',
    products: 'Wyposażenie wyprawy',
    siblings: 'Pozostałe zdjęcia z wyprawy',
    terms: 'Warunki korzystania ze zdjęć (po francusku)',
  },
};
