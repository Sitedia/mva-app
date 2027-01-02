/**
 * The texts that the visitors read, in Polish (DEC-299), in the shape of the French ones.
 */
import {
  counted,
  methodSentence,
  type MethodCounts,
  type MethodPageKind,
} from '@/text/method-sentence';
import type { Messages } from './fr';

const plural = (count: number, one: string, few: string, many: string) => {
  if (count === 1) return one;
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
};

export const messages: Messages = {
  site: {
    name: 'Mój samochód do spania',
    byline: 'par Ma Voiture Aménagée',
    locale: 'pl-PL',
    shortName: 'Mój samochód',
    devName: 'MVA Dev',
    localName: 'MVA Local',
    shareImageAlt:
      'Szary SUV urządzony do spania, otwarte drzwi i klapa na trawiastej drodze, widoczne posłanie i poduszki, jesienny las',
    homeTitle: 'Jak urządzić samochód do spania | Mój samochód do spania',
    titleTemplate: '%s | Mój samochód do spania',
    description:
      'Urządź samochód bez wiercenia, śpij w nim spokojnie i ruszaj w podróż po Francji: praktyczne poradniki, od wyboru materaca po pierwszą noc.',
    author: 'Cédric',
  },
  slugs: {
    sheets: 'poradniki',
    about: 'o-mnie',
    architect: 'architekt-ai',
    services: 'uslugi',
    partners: 'wspolpraca',
    contact: 'kontakt',
    chat: 'czat-z-leo',
    privacy: 'prywatnosc',
    gearList: 'moja-lista',
    layoutCheck: 'sprawdz-zabudowe',
    // DEC-303, DEC-322: the words of the sections of the whole site, `/pl/wiedza`.
    knowledge: 'wiedza',
    roadtrips: 'road-tripy',
    photos: 'zdjecia',
    vehicles: 'samochody',
    gear: 'sprzet',
  },
  languages: {
    label: 'Język strony',
  },
  // GLIST-02, DEC-330: « Ma liste », and « Sauvegarder » on a sheet (GLIST-05).
  gearList: {
    title: 'Moja lista',
    close: 'Zamknij listę',
    intro:
      'Zaznacz to, co już masz: resztę trzeba jeszcze przygotować. Twoja lista będzie tu czekać przy następnej wizycie.',
    unavailable: 'Lista jest chwilowo niedostępna. Spróbuj ponownie za moment.',
    count: (ready: number, total: number) => `Gotowe: ${ready} z ${total}`,
    seeItem: (item: string) => `Zobacz poradnik: ${item}`,
    optionalTitle: 'Opcjonalnie',
    notesTitle: 'Uwagi',
    notesPlaceholder: 'Wymiar, planowany zakup, rzecz do sprawdzenia…',
    wishListTitle: 'Moja lista na Amazonie',
    save: 'Zapisz',
    copied: 'Link skopiowany',
    memory:
      'Twoja lista jest przechowywana przez rok w pliku cookie twojej przeglądarki, bez konta. Twoje uwagi nie trafiają do linku.',
    reset: 'Wyczyść',
    resetQuestion: 'Usunąć zaznaczenia i uwagi?',
    resetCancel: 'Anuluj',
    received: 'Ten link zawiera listę, a na tym urządzeniu masz już swoją.',
    receivedReplace: 'Użyj listy z linku',
    receivedKeep: 'Zachowaj moją',
  },
  // DEC-321: the banner of the announcements under the header.
  announcements: {
    close: 'Zamknij ogłoszenie',
  },
  navigation: {
    label: 'Główna nawigacja',
    home: 'Praktyczne poradniki',
    guides: 'Praktyczne przewodniki',
    layoutCheck: 'Sprawdź moją zabudowę',
    vehicles: 'Samochody do zabudowy',
    travels: 'Zdjęcia z wypraw',
    chat: 'Zaprojektuj moje wyposażenie',
    roadtrips: 'Road tripy',
    gear: 'Moje testy sprzętu',
    about: 'Kim jestem?',
    documents: 'Baza wiedzy',
    account: 'Strefa użytkownika',
    signedIn: 'Zalogowano',
    openMenu: 'Otwórz menu strony Mój samochód do spania',
    darkMode: 'Tryb ciemny',
    closeMenu: 'Zamknij menu',
    lightMode: 'Tryb jasny',
  },
  refusals: {
    READER_SIGN_IN_REQUIRED:
      'Wykorzystałeś już dzisiejsze darmowe pytania. Z bezpłatnym kontem masz ich więcej.',
    READER_QUOTA_EXCEEDED: 'Wykorzystałeś wszystkie dzisiejsze pytania. Wróć jutro, od północy.',
    CONVERSATION_CEILING_REACHED:
      'Asystent odpowiedział dziś na wiele pytań i odpoczywa. Wróć jutro, od północy.',
    CONVERSATION_MODEL_QUOTA_EXCEEDED:
      'Asystent jest teraz bardzo oblegany. Spróbuj ponownie za kilka minut.',
    CONVERSATION_MODEL_UNAVAILABLE: 'Asystent nie mógł odpowiedzieć. Spróbuj ponownie za chwilę.',
    CONVERSATION_ANSWER_REFUSED:
      'Ta odpowiedź nie jest zgodna z warunkami korzystania ze strony. Przepraszamy za kłopot: możesz przeformułować pytanie.',
    VALIDATION_FAILED: 'Pytanie musi mieć od 2 do 2000 znaków.',
    QUESTION_PERSONAL_DATA:
      'Twoje pytanie zawiera dane osobowe (adres e-mail, telefon, adres, nazwisko…). Usuń je i zadaj pytanie ponownie.',
    QUESTION_OFF_TOPIC:
      'Asystent odpowiada tylko na pytania o podróżowanie i nocowanie w urządzonym samochodzie. Przeformułuj pytanie tak, by dotyczyło twojego samochodu.',
    other: 'Usługa w tej chwili nie odpowiada. Spróbuj ponownie za chwilę.',
    signIn: 'Zaloguj się',
    signUp: 'Załóż konto',
    articles: 'Czytaj przewodniki',
  },
  assistant: {
    name: 'Léo',
  },
  home: {
    heading: 'Podróżuj swobodnie swoim samochodem',
    definition: {
      start: '',
      term: 'Auto przerobione na kampera',
      end: ' to zwykły samochód na co dzień, w którym kładziesz to, czego trzeba do spania i podróży: materac, często na mostku między siedzeniami (podporze, która wypełnia pustkę za przednimi fotelami), i kilka toreb.',
      more: 'Czy to kombivan (wysokie auto jak Berlingo), kombi, SUV, czy auto miejskie, nadal służy na co dzień: to ani van, ani kamper.',
    },
    definitionLink: 'Poznaj auta przerobione na kampera',
    author:
      'Road trip to dla mnie wolność, powrót do natury i przyjemność podróżowania bez pośpiechu. Opowiadam tu o moich wyprawach, o sprzęcie, który zabieram, i o tym, czego uczę się po drodze.',
    authorLink: 'Moja droga i mój sposób podróżowania',
    kits: {
      title: 'Moja filozofia „No-kit”',
      intro:
        'Podróżuję bez zestawu i bez skrzyni, dla prostoty i z zamiłowania do minimalizmu: materac na mostku między siedzeniami i kilka toreb wystarczą, by spać na płasko. W samochodzie zestaw ze sklepu ma często trzy wady:',
      drawbacks: [
        {
          name: 'Waga',
          text: 'w co czwartym zestawie ponad 50 kg, do podniesienia przy każdym montażu.',
        },
        { name: 'Cena', text: 'ponad 1000 € za co drugi zestaw.' },
        {
          name: 'Niebezpieczeństwo',
          text: 'niektórych zestawów nie da się złożyć, a na czas jazdy powinny być bezpiecznie schowane w bagażniku.',
        },
      ],
      choice:
        'Podróż bez zestawu to wybór, który na tej stronie polecam w pierwszej kolejności: daje dyskrecję i dużo prostoty w road tripie.',
      link: 'Rozważ, czy warto mieć skrzynie',
    },
    sections: {
      title: 'Rozpocznij przygodę!',
      sheetsTitle: (count: number) =>
        `${count} ${plural(count, 'praktyczny poradnik', 'praktyczne poradniki', 'praktycznych poradników')}, bez zestawu`,
      gearTitle: 'Moje testy sprzętu',
      documentsTitle: 'Moja baza wiedzy',
      vehiclesTitle: (count: number) =>
        `${count} ${plural(count, 'samochód', 'samochody', 'samochodów')} do zabudowy`,
      roadtripsTitle: (count: number) =>
        `${count} ${plural(count, 'album', 'albumy', 'albumów')} ze zdjęciami z wypraw`,
      sheets: 'Spanie, gotowanie, światło, wyjazd, w kolejności ścieżki.',
      vehicles: 'Długość łóżka i wymiary, model po modelu.',
      layoutCheck: 'Kilka pytań i lista rzeczy do poprawy.',
      roadtrips: 'Moje road tripy w obrazach.',
      gear: 'To, co naprawdę zabieram.',
      documents: 'Lekcje i relacje podróżników.',
    },
  },
  articles: {
    metaTitle: 'Praktyczne przewodniki: jak urządzić samochód',
    heading: (count: number) => `Niezbędne poradniki, jak urządzić samochód (${count})`,
    description:
      'Wszystkie przewodniki, oparte na doświadczeniach z drogi: nocleg na dziko, spanie, gotowanie, energia i organizacja, by spać i podróżować samochodem.',
    intro: (count: number) =>
      `Urządź swój samochód w ${count} ${plural(count, 'poradniku', 'poradnikach', 'poradnikach')}, aby spać w nim spokojnie, gotować, mieć światło i ruszać w podróż po Francji, bez skrzyni do zabudowy.`,
    stages: 'Etapy ścieżki',
    all: 'Wszystko',
    empty: 'Na razie brak artykułów.',
    pagination: 'Paginacja',
    previous: 'Poprzednia strona',
    next: 'Następna strona',
    page: (page: number) => `Strona ${page}`,
    stageTitle: (name: string) =>
      `Urządzanie samochodu: ${name.toLowerCase()} | Mój samochód do spania`,
    stageDescription: (name: string) =>
      `Etap „${name}” ścieżki: poradniki o spaniu i podróżowaniu w urządzonym samochodzie, bez wiercenia.`,
    stageHeading: (name: string) => `Urządzanie samochodu: ${name.toLowerCase()}`,
    stageIntro: (name: string, count: number) =>
      `${count} ${plural(count, 'praktyczny poradnik', 'praktyczne poradniki', 'praktycznych poradników')} na etap „${name}”: spanie i podróżowanie w urządzonym samochodzie, bez wiercenia.`,
  },
  vehicles: {
    title: 'Samochody, które można przystosować do spania, model po modelu',
    metaTitle: 'Samochód przystosowany do spania: jaki model wybrać?',
    description:
      'Długość leżanki, szerokość między nadkolami, wysokość wnętrza i materac dla każdego modelu: Dacia, Renault, Citroën, Peugeot, Volkswagen, Tesla…',
    intro: (count: number) =>
      `${count} ${plural(count, 'model uporządkowany', 'modele uporządkowane', 'modeli uporządkowanych')} według marek, każdy z długością leżanki, wymiarami wnętrza i wyposażeniem bez wiercenia.`,
    empty: 'Na razie brak kart samochodów.',
    back: 'Wróć do samochodów',
    brands: 'Marki',
    allBrands: 'Wszystkie',
    otherModels: 'Inne modele',
    bedLength: (meters: string) => `Leżanka ${meters} m`,
    bedRange: (shortest: string, longest: string) => `Leżanka od ${shortest} do ${longest} m`,
    seats: (count: number) => `${count} ${plural(count, 'miejsce', 'miejsca', 'miejsc')}`,
  },
  /** DEC-373: the table and the drawing of the sizes of a vehicle sheet. */
  vehicleSizes: {
    title: (name: string) => `Wymiary łóżka, ${name}`,
    size: 'Wymiar',
    measure: 'Pomiar',
    setups: {
      banquette: 'Złożona kanapa',
      pont: 'Złożona kanapa i mostek za fotelami',
      'place-avant': 'Opuszczony fotel pasażera, dla jednej osoby',
      'sieges-retires': 'Wyjęte siedzenia',
      kit: 'Zestaw producenta',
    },
    range: (from: string, to: string) => `od ${from} do ${to}`,
    sizes: {
      bedLength: 'Długość łóżka',
      bedLengthFront: 'Długość z miejscem z przodu',
      footWidth: 'Szerokość przy stopach, między nadkolami',
      headWidth: 'Szerokość przy głowie',
      headroom: 'Wysokość nad łóżkiem',
    },
    caution: 'łóżko na desce, która przy zderzeniu staje się pociskiem: nie powtarzaj tego',
    layouts: {
      title: 'Możliwe konfiguracje',
      none: 'Dla tego pojazdu nie sprawdzono jeszcze żadnej konfiguracji.',
      names: {
        'deux-places-arriere': 'Dwie osoby z tyłu',
        'une-place-arriere': 'Jedna osoba z tyłu',
        'une-place-passager': 'Jedna osoba, na całej długości',
        'plancher-fourgonnette': 'Goła podłoga małego dostawczaka',
      },
      kitName: (name: string, maker: string) =>
        `Dwie osoby z tyłu z zestawem ${name} marki ${maker}`,
      homemadeName: (maker: string) => `Dwie osoby z tyłu ze skrzynią własnej roboty (${maker})`,
      variantNames: {
        pack: 'Dwie osoby z tyłu z zestawem',
        'sieges-retires': 'Dwie osoby z tyłu, fotele wyjęte',
      },
      texts: {
        'deux-places-arriere':
          'Cała tylna kanapa jest złożona; materac sięga od oparć przednich foteli do tylnej klapy, na mostku między siedzeniami.',
        'une-place-arriere': 'Większa część kanapy jest złożona; druga pozostaje podniesiona.',
        'une-place-passager':
          'Fotel pasażera jest złożony; materac sięga od deski rozdzielczej do tylnej klapy.',
        'plancher-fourgonnette': 'Materac leży na podłodze ładunkowej, za przednimi fotelami.',
        pack: 'Łóżko rozkłada się ze skrzyni w bagażniku: jest wyżej, a więc bliżej dachu.',
        caisson:
          'Łóżko spoczywa na skrzyni, którą przed jazdą składa się do bagażnika, przy podniesionej kanapie.',
        'sieges-retires': 'Materac leży na podłodze, w miejscu wyjętych tylnych foteli.',
      },
      /** DEC-422: what each kind of bed is good for, the same on every car. */
      advantages: {
        onePerson: ['Korzystasz z tylnej kanapy, żeby usiąść z tyłu'],
        twoPeople: [
          'Śpicie we dwoje albo masz duże łóżko dla siebie',
          'W pojedynkę ułożysz wszystkie rzeczy wzdłuż łóżka, po jednej stronie',
        ],
        kit: ['Gotowe rozwiązanie', 'Wygoda i miejsce na rzeczy'],
        homemade: ['Łóżko na twój wymiar, do samodzielnego zbudowania'],
      },
      budget: (amount: string) => `Budżet: około ${amount}`,
      budgetCovers: {
        'pont-1': 'Mostek między siedzeniami i materac',
        'pont-2': 'Mostek między siedzeniami i dwa materace jednoosobowe',
        'matelas-1': 'Materac jednoosobowy',
        'matelas-2': 'Dwa materace jednoosobowe',
        kit: 'Zestaw z materacem',
        'kit-maison': 'Drewno, okucia i materac',
      },
      /** DEC-429: the beds that were studied and set aside. */
      discouraged: {
        title: 'Konfiguracje niezalecane',
        rear: 'Z tyłu, dla jednej lub dwóch osób',
        open: 'Dlaczego?',
        ceiling: {
          short: (size: string) => `Sufit za nisko: ${size} nad materacem`,
          why: (size: string, least: string) =>
            `Między materacem a sufitem potrzeba co najmniej ${least}, żeby się obrócić i ułożyć. Tutaj, przy cienkim materacu 5 cm, zostaje ${size}.`,
        },
        seat: {
          short: (weight: string) => `Fotel pasażera: limit ${weight}`,
          why: (weight: string) =>
            `Według instrukcji oparcie fotela pasażera złożone do przodu wytrzymuje najwyżej ${weight}: mniej niż waży dorosły. Leżenie na nim może uszkodzić samochód.`,
        },
        length: {
          short: (size: string) => `Łóżko za krótkie: ${size}`,
          why: (size: string, least: string) =>
            `Żeby się położyć, nawet z podkurczonymi nogami, potrzeba co najmniej ${least}. Tutaj łóżko ma ${size}.`,
        },
        /** DEC-445: a mattress for one on a bench that only folds whole. */
        bench: {
          short: 'Kanapa jednoczęściowa',
          why: 'Kanapa składa się tylko w całości. Materac dla jednej osoby przykrywa tylko jej część: reszta, bez ochrony, może się zniszczyć pod ciężarem twoich rzeczy.',
        },
        seeOthers: 'Konfiguracje pokazane wyżej sprawdzą się lepiej.',
        noOther:
          'Nie polecamy żadnego łóżka w tym samochodzie. Połóż się w środku i oceń samodzielnie.',
      },
      weight: (kilograms: number) => `${kilograms} kg`,
      atMost: (kilograms: number) => `najwyżej ${kilograms} kg`,
      tallest: (size: string) => `Maks. wzrost: ${size}`,
      anySize: 'Każdy wzrost',
      about: size => `około ${size}`,
      estimated: 'Wartość szacunkowa, do sprawdzenia w twoim aucie',
      idea: {
        label: 'Pomysł do wypróbowania',
        two: 'Dwie osoby z tyłu, do samodzielnego wykonania',
        one: 'Jedna osoba, na całej długości, do samodzielnego wykonania',
        text: 'Zestaw z kilku elementów, na twój wymiar, który przed dalszą jazdą w całości chowa się w bagażniku, przy podniesionej tylnej kanapie.',
      },
      allViews: 'Widoki łóżka',
      criteria: {
        length: 'Długość materaca',
        headWidth: 'Szerokość materaca przy ramionach',
        footWidth: 'Szerokość materaca przy stopach',
        width: 'Szerokość materaca',
        headroom: 'Wysokość nad łóżkiem',
        bench: 'Kanapa',
        seat: 'Fotel pasażera',
        bootDepth: 'Głębokość bagażnika, kanapa rozłożona',
      },
      notes: { monobloc: 'jednoczęściowa', option: 'dzielona, w opcji' },
      sizesTitle: 'Wymiary',
      warnings: {
        driver:
          'Fotel kierowcy musi zawsze pozostać wolny. Jeśli jest przesunięty lub pochylony do przodu, musi dać się w kilka sekund ustawić z powrotem w pozycji do jazdy, a zabudowa nie może go blokować.',
        stowing:
          'Każdy zestaw musi być schowany i zabezpieczony w bagażniku, zanim ruszysz w dalszą drogę.',
        sizes:
          'Wymiary mogą się różnić w zależności od wersji wyposażenia lub zawierać błędy. Przed zakupem zawsze sprawdź wymiary samochodu.',
      },
      only: (names: string) => `tylko ${names}`,
      atLeast: (size: string) => `potrzeba ${size}`,
      criterion: (name: string, text: string) => `${name}: ${text}`,
      split: 'dzielona',
      flat: 'składa się na płasko',
      open: 'Zobacz wymiary materaca',
      close: 'Zamknij',
      views: {
        volume: 'Widok przestrzenny',
        top: 'Widok z góry',
        side: 'Widok z boku',
      },
      words: {
        front: 'przód',
        tailgate: 'tylna klapa',
        bridge: 'mostek',
        box: 'skrzynia',
        length: 'długość materaca',
        width: 'szerokość',
        height: 'wysokość',
      },
    },
    sourcesLabel: (count: number) => (count === 1 ? 'Źródło: ' : 'Źródła: '),
    /** DEC-446: over the link toward « Vérifier mon aménagement ». */
    checkText:
      'Masz już zabudowane auto? Wystarczy kilka pytań, żeby zobaczyć, co trzeba poprawić.',
    measureTitle: 'Zmierz swój samochód w 2 minuty',
    measureIntro: 'Dwa samochody tego samego modelu mogą się różnić. Zanim kupisz materac:',
    measureSteps: [
      'Złóż tylną kanapę i połóż się w środku przy zamkniętej klapie: to najlepszy test.',
      'Długość: od zamkniętej klapy bagażnika do oparć przednich foteli, przesuniętych maksymalnie do przodu.',
      'Długość po stronie pasażera: od zamkniętej klapy bagażnika do deski rozdzielczej, przy złożonym fotelu pasażera.',
      'Szerokość: między nadkolami, w najwęższym miejscu.',
      'Wysokość: od złożonego oparcia do sufitu, minus grubość materaca.',
    ],
  },
  article: {
    updated: (date: string) => `Zaktualizowano ${date}`,
    summary: 'W skrócie',
    signedBy: (author: string) => `— ${author}`,
    testimonySource: 'Źródło',
    caution: (subject: string) => `⚠ Nie powtarzaj tego: ${subject}`,
    moreTestimonies: 'Zobacz więcej relacji',
    enlarge: 'Powiększ zdjęcie',
    playVideo: (title: string) => `Odtwórz wideo: ${title}`,
    // VIDEO-06, DEC-359: under a video not to reproduce, toward the sheet of its risk.
    videoUpcoming: (publishedAt: string) =>
      `Film dostępny od ${new Intl.DateTimeFormat('pl-PL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(publishedAt))} UTC`,
    videoCaution: (subject: string) =>
      `⚠ Nie powtarzaj tego: karta o temacie „${subject}” wyjaśnia dlaczego`,
    gear: 'Zestawy do wyposażenia się',
    nextSheetTitle: 'Przejdź do następnego poradnika',
    seeOuting: 'Zobacz wyjazd',
    nextTitle: 'Czytaj dalej',
    back: 'Wróć do poradników',
    // DEC-253: the signature under the date of a sheet, beside the photo of the author: « Cédric, concepteur de… ».
    signature: 'projektant urządzonych samochodów',
  },
  conversation: {
    title: 'Zastosowanie w twoim projekcie',
    label: 'Twoja wiadomość',
    askChip: (question: string) => `Zapytaj Léo: ${question}`,
    retrying: 'Léo jest bardzo oblegany: kolejna próba…',
    send: 'Wyślij',
    over: 'Ta rozmowa osiągnęła limit wiadomości.',
    restart: 'Nowa rozmowa',
  },
  leo: {
    launch: 'Zapytaj Léo',
    title: 'Léo, asystent AI',
    hello: 'Cześć, jestem Léo, AI serwisu Ma Voiture Aménagée.',
    question: 'Jakie masz pytanie?',
    close: 'Zamknij rozmowę',
  },
  chatPage: {
    title: 'Zaprojektuj moje wyposażenie',
    description:
      'Zadaj pytanie Léo, AI strony Ma Voiture Aménagée: spanie, gotowanie, oświetlenie i road trip w urządzonym samochodzie.',
    opener:
      'Zadaj pytanie o urządzenie swojego samochodu: spanie, gotowanie, oświetlenie, mycie się czy road trip. Odpowiedzi opierają się na poradnikach i relacjach ze strony, a czasem poproszę cię o doprecyzowanie, by porada pasowała do twojej podróży. Jakie masz pytanie?',
    openerReply: 'Jak spać w samochodzie?',
  },
  chat: {
    send: 'Zapytaj AI',
    steps: ['Przeszukiwanie bazy wiedzy …', 'Wybór źródeł …', 'Pisanie odpowiedzi …'],
    headerPlaceholder: 'Zapytaj Léo…',
    searchPlaceholder: 'Szukaj',
    close: 'Zamknij',
  },
  safety: {
    title: (count: number) => `Bezpieczeństwo (${count})`,
    plain: 'Bezpieczeństwo',
    more: 'dowiedz się więcej',
  },
  answerDetails: {
    sources: (count: number) => `Źródła (${count})`,
    close: 'Zamknij',
    readMore: (count: number) => `Czytaj też (${count})`,
    testimonies: 'Relacje',
    source: 'Źródło',
    raw: 'Surowe dane',
    rawLoading: 'Odczyt bazy wiedzy…',
    rawRefused: 'Surowe dane są dostępne tylko dla zalogowanego administratora.',
    rawQuestion: 'Pytanie',
    anchors: 'Kotwice',
    edges: 'Przebyte relacje',
    chapters: 'Przeklasyfikowane rozdziały',
    communities: 'Społeczności',
    copy: 'Kopiuj JSON',
    copied: 'JSON skopiowany',
    json: 'Pełny JSON',
    sourcesTitle: 'Źródła',
  },
  answerActions: {
    copy: 'Kopiuj',
    copied: 'Skopiowano',
    share: 'Udostępnij',
  },
  answerNotice: {
    notice: (size: string | null) =>
      `Odpowiedź wygenerowana przez Léo, AI wytrenowaną i wyspecjalizowaną w urządzaniu samochodów${size ? ` (${size})` : ''}. Rozstrzygające są oficjalne przepisy, ubezpieczyciel i instrukcja producenta.`,
    size: (concepts: string, relations: string, testimonies: string) =>
      `pojęcia: ${concepts}, relacje z doświadczeń: ${testimonies}, powiązania: ${relations}`,
    reply: (reply: string) => `Odpowiedz „${reply}”`,
  },
  stickyField: {
    send: 'Wyślij',
    thinking: 'Léo przygotowuje odpowiedź…',
    assistant: 'Léo, AI',
    specialty: 'wyspecjalizowana w urządzaniu samochodów',
    size: (concepts: string, relations: string, testimonies: string) =>
      `pojęcia: ${concepts} · relacje: ${testimonies} · powiązania: ${relations}`,
  },
  /** METH-01 to METH-04, DEC-375: « Sources et méthode », how each page is made. */
  method: {
    sentence: (page: MethodPageKind, counts: MethodCounts) =>
      methodSentence(
        'pl-PL',
        {
          sheet: 'Ten poradnik powstał',
          lesson: 'Ta lekcja powstała',
          page: 'Ta strona powstała',
        }[page],
        [
          counted(
            counts.notions,
            'na podstawie jednego pojęcia z bazy wiedzy Cédrica',
            n => `na podstawie ${n} pojęć z bazy wiedzy Cédrica`,
          ),
          counted(
            counts.experiences,
            'jednego z jego własnych doświadczeń',
            n => `${n} jego własnych doświadczeń`,
          ),
          counted(
            counts.testimonies,
            'jednej relacji podróżników',
            n => `${n} relacji podróżników`,
          ),
          counted(
            counts.measures,
            'jednego pomiaru, który sam wykonał',
            n => `${n} pomiarów, które sam wykonał`,
          ),
        ],
        counted(counts.sources, 'w oparciu o jedno źródło', n => `w oparciu o źródła (${n})`),
      ),
    written: 'Tekst jest pisany z pomocą AI, wyłącznie na podstawie tej bazy',
    link: 'jak powstaje ta strona',
    reviewedBy: 'Wersję francuską sprawdził',
    reviewedOn: (date: string) => date,
    panel: 'Zastosowana metoda',
    // METH-03: over the list of the notions of the panel.
    panelIntro: (count: number) =>
      `Ta strona powstała na podstawie pojęć (${count}) wprowadzonych przez autora do bazy wiedzy:`,
    allNotions: (count: number) => `Zobacz wszystkie pojęcia (${count})`,
    askNotion: (name: string) => `Co baza wie o temacie „${name}”?`,
  },
  articleNotice: {
    title: 'Napisane przez pasjonata',
    text: 'Podane przepisy obowiązują we Francji. Rozstrzygające są oficjalne przepisy, ubezpieczyciel i instrukcja producenta, a każdy odpowiada za własne wybory.',
    translated: 'Przetłumaczono z francuskiego, może zawierać błędy.',
  },
  // SEO-10, DEC-376: the words of the Markdown version of a page.
  markdown: {
    address: 'Strona: ',
    reviewed: (author: string, date: string) => `Sprawdzone przez: ${author}, ${date}`,
    author: (author: string) => `Autor: ${author}, projektant samochodów przystosowanych do spania`,
    scope:
      'Zakres: samochody osobowe i kombivany, Francja metropolitalna; wyposażenie tylko układane, bez mocowania czegokolwiek w aucie („No-kit”)',
    // DEC-390: the rules of the safety sign and the philosophy of the site, the same in every file.
    safetyIntro: 'Te zasady dotyczą wszystkich stron serwisu, niezależnie od tematu.',
    safetyReasons: {
      windows:
        'około 1,5 cm to minimum, nawet w deszczu lub na dużym mrozie; przy zamkniętych szybach powietrze się nie wymienia, a CO2 i wilgoć się gromadzą.',
      engine:
        'spanie przy włączonym silniku grozi śmiertelnym zatruciem tlenkiem węgla, zwłaszcza gdy śnieg zatka rurę wydechową.',
      fire: 'w samochodzie kuchenka lub płomień grozi pożarem i zatruciem tlenkiem węgla, gazem niewidocznym i bezwonnym; kuchenkę zapala się tylko na zewnątrz.',
      heater:
        'ogrzewanie gazowe, naftowe lub z otwartym płomieniem w kabinie grozi zatruciem tym samym gazem; śpiwór na duży mróz i termofor grzeją bez tego ryzyka.',
      wood: 'na postoju deska może podpierać łóżko; przed jazdą chowa się ją i blokuje w bagażniku, przy podniesionym oparciu tylnej kanapy. Zostawiona w kabinie nie ugina się przy zderzeniu i staje się pociskiem, nawet dobrze zamocowana; zastępują ją półsztywny mostek między siedzeniami i miękkie torby.',
    },
    safetySources: 'Kilka źródeł (po francusku, angielsku i niemiecku):',
    philosophyTitle: 'Filozofia strony: „No-kit”',
    philosophyIntro:
      'Ma Voiture Aménagée pomaga spać i podróżować codziennym samochodem (miejskim, kombi, SUV-em, kombivanem) we Francji metropolitalnej. Porady należy czytać w tym kontekście.',
    philosophy: [
      'Nic na stałe: żadnych śrub, wiercenia ani kleju; wyposażenie tylko się układa, a samochód w mniej niż 15 minut jest pusty i wraca do układu fabrycznego.',
      'Gotowy do jazdy: przed wyruszeniem łóżko się składa, a materac, mostek między siedzeniami i torby są zablokowane lub przypięte pasami.',
      'Szara strefa ominięta: we Francji istotna przeróbka pojazdu wymaga nowej homologacji (francuski kodeks drogowy, artykuł R321-16: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006841763); wyposażenie tylko ułożone, bez niczego na stałe, pozwala jej uniknąć, a ubezpieczyciel potwierdza, co obejmuje polisa.',
      'Mało sprzętu: na początek wystarczą materac, mostek między siedzeniami, zasłonki na szyby i miękkie torby.',
      'Doświadczenie i źródła: podróże autora, relacje podpisane przez ich autorów i wymiary z podanym źródłem; strona inspiruje, a każdy wybiera sam.',
    ],
    product: 'Produkt: ',
    photo: 'Zdjęcie: ',
    panorama: 'Zdjęcie 360 stopni: ',
    context: 'Kontekst z bazy wiedzy',
    contextIntro: 'Co jeszcze baza wiedzy tej strony mówi na ten temat.',
    lexicon: 'Słowniczek',
    further: 'Czytaj dalej',
    previous: 'Poprzednia strona: ',
    next: 'Następna strona: ',
    questions: 'Pytania do Léo, asystenta strony: ',
    languages: 'W innych językach: ',
    label: (text: string) => `${text}: `,
  },
  legalNotice: {
    title: 'Informacje prawne podane orientacyjnie',
    text: 'dotyczą Francji i mogą być niedokładne lub nieaktualne; rozstrzygające są oficjalny tekst, urząd gminy, ubezpieczyciel lub instrukcja producenta, a ta strona, pisana przez osobę prywatną, nie jest źródłem prawnym.',
  },
  documents: {
    title: 'Baza wiedzy',
    metaTitle: 'Baza wiedzy o urządzonym samochodzie',
    description:
      'Pojęcia związane z urządzonym samochodem, każde na osobnej stronie, z relacjami podróżników. Każdy dokument odsyła do swojego praktycznego poradnika.',
    pageTitle: (page: number) => `Baza wiedzy, strona ${page}`,
    pageDescription: (page: number) =>
      `Strona ${page} bazy wiedzy o urządzonym samochodzie: pojęcia, każde na osobnej stronie, z relacjami podróżników.`,
    searchLabel: 'Szukaj w bazie wiedzy',
    searchPlaceholder: 'Pojęcie, sprzęt, miejsce…',
    searchButton: 'Szukaj',
    resultsTitle: (query: string) => `Wyszukiwanie: „${query}”`,
    count: (count: number) =>
      count === 0
        ? 'Żaden dokument nie pasuje.'
        : `${count} ${plural(count, 'wynik', 'wyniki', 'wyników')}.`,
    noResult: 'Nic nie znaleziono w bazie: zadaj raczej pytanie Léo.',
    all: 'Cała baza',
    empty: 'Baza wiedzy pojawi się wkrótce.',
    testimonies: (count: number) => `${count} ${plural(count, 'relacja', 'relacje', 'relacji')}`,
    sheet: 'Praktyczny poradnik',
    testimoniesTitle: 'Relacje',
    related: 'Powiązane pojęcia',
    products: 'Sprzęt',
    kindTitle: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const title = {
        lecon: 'Lekcje o urządzonym samochodzie',
        temoignages: 'Relacje podróżników w urządzonym samochodzie',
        vecus: 'Przeżycia autora w urządzonym samochodzie',
        video: 'Filmy o urządzonym samochodzie',
      }[kind];
      return page > 1 ? `${title}, strona ${page}` : title;
    },
    kindDescription: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const description = {
        lecon:
          'Lekcje z bazy wiedzy: każde pojęcie związane z urządzonym samochodem wyjaśnione, wraz z jego praktycznym poradnikiem.',
        temoignages:
          'Relacje podróżników w urządzonym samochodzie, zebrane według tematów: co robią, czym się różnią, co radzą.',
        vecus:
          'Przeżycia autora w urządzonym samochodzie, zebrane według tematów, tak jak je opowiedział.',
        video: 'Filmy autora, jego testy w urządzonym samochodzie, każdy z transkrypcją.',
      }[kind];
      return page > 1 ? `Strona ${page}. ${description}` : description;
    },
    fiche: 'Pogłębia poradnik:',
    sheetTitle: 'Pełny poradnik',
    themeLink: (name: string, count: number) => `${name} (${count})`,
    experiencesTitle: 'Przeżycia autora',
    // VIDEO-04, DEC-359: the title of the transcript of the page of a video.
    transcriptTitle: 'Transkrypcja filmu',
    back: 'Wróć do lekcji',
  },
  product: {
    see: (shop: string) => `Zobacz w ${shop}`,
    partner: 'Link partnerski, może przynieść prowizję',
    // DEC-454: the gear that the author takes today, and the link to his road trips.
    current: 'Obecnie używam na moich road tripach',
    seeOutings: 'Zobacz moje wyjazdy',
  },
  gear: {
    title: 'Moje testy sprzętu na road trip',
    metaTitle: 'Sprzęt do urządzonego samochodu',
    metaDescription:
      'Sprzęt, który zabieram, by spać i podróżować autem, według potrzeb: spanie, zasłony, porządek, prąd, gorąca woda, higiena i światło.',
    // SHOW-12, DEC-339: the page of the test of a product.
    testTitle: 'Test',
    testInProgress: 'Test tego produktu jest w trakcie pisania.',
    back: 'Wróć do moich testów',
    productTitle: (name: string) => `${name}, test`,
    productDescription: (name: string) =>
      `Test produktu ${name}, sprzętu, który autor strony zabiera w podróże samochodem.`,
  },
  account: {
    answersTitle: 'Moje pytania',
    answerDate: (date: string) => `Zadane ${date}`,
    noAnswer: 'Na razie brak pytań.',
    signInTitle: 'Witaj ponownie',
    signUpTitle: 'Załóż konto',
    gain: (limit: number) =>
      `Z bezpłatnym kontem: ${limit} ${plural(limit, 'pytanie', 'pytania', 'pytań')} dziennie do asystenta.`,
    gainUnknown: 'Z bezpłatnym kontem zadasz asystentowi więcej pytań.',
    modes: 'Wybór',
    signIn: 'Zaloguj się',
    signUp: 'Załóż konto',
    google: 'Kontynuuj przez Google',
    or: 'lub za pomocą adresu e-mail',
    email: 'Adres e-mail',
    password: 'Hasło',
    passwordHint: 'Co najmniej 8 znaków.',
    forgotten: 'Nie pamiętasz hasła?',
    withoutAccount: 'Kontynuuj bez konta',
    waiting: {
      google: 'Logowanie przez Google…',
      password: 'Sprawdzanie adresu…',
      session: 'Otwieranie sesji…',
      done: 'Zalogowano',
    },
    slow: 'Logowanie trwa dłużej niż zwykle.',
    retry: 'Spróbuj ponownie',
    cancel: 'Anuluj',
    noGoogleAccount:
      'Logowanie przez Google nie zostało ukończone: nie wybrano konta. Możesz spróbować ponownie.',
    resetSent:
      'Jeśli dla tego adresu istnieje konto, właśnie wysłaliśmy e-mail, by ustawić nowe hasło.',
    resetNeedsEmail: 'Najpierw wpisz swój adres e-mail.',
    verificationSent:
      'Właśnie wysłaliśmy e-mail weryfikacyjny. Otwórz link, który zawiera, aby korzystać ze wszystkich pytań.',
    errors: {
      'auth/invalid-credential': 'Nieprawidłowy adres lub hasło.',
      'auth/wrong-password': 'Nieprawidłowy adres lub hasło.',
      'auth/user-not-found': 'Nieprawidłowy adres lub hasło.',
      'auth/email-already-in-use': 'Dla tego adresu istnieje już konto: zaloguj się.',
      'auth/weak-password': 'Wybierz hasło o długości co najmniej 8 znaków.',
      'auth/invalid-email': 'Ten adres e-mail jest nieprawidłowy.',
      'auth/too-many-requests': 'Zbyt wiele prób. Spróbuj ponownie za kilka minut.',
      'auth/network-request-failed': 'Połączenie nie powiodło się. Sprawdź swoją sieć.',
      READER_EMAIL_DOMAIN_BLOCKED:
        'Jednorazowe adresy e-mail nie są akceptowane. Użyj swojego zwykłego adresu.',
      READER_SESSION_INVALID: 'Sesja wygasła. Spróbuj ponownie.',
      other: 'Logowanie nie powiodło się. Spróbuj ponownie za chwilę.',
    },
    title: 'Moje konto',
    signedInAs: 'Zalogowano jako',
    verified: 'Adres zweryfikowany',
    unverified:
      'Adres nie został jeszcze zweryfikowany: otwórz link z e-maila weryfikacyjnego. Nie dostałeś go? Wyloguj się i zaloguj ponownie, a wyślemy nowy e-mail.',
    questionsLeft: (remaining: number, limit: number) =>
      `Pytania do asystenta dzisiaj: ${remaining} z ${limit}.`,
    signOut: 'Wyloguj się',
    deleteTitle: 'Usuń moje konto',
    deleteText: (email: string) =>
      `Twoje konto ${email} zostanie usunięte, a jego identyfikator odłączony od twoich pytań. Aby potwierdzić, wpisz swój adres e-mail.`,
    deleteConfirm: 'Usuń na zawsze',
    deleteMismatch: 'Adres nie zgadza się z adresem konta.',
  },
  about: {
    title: 'Kim jestem?',
    metaDescription:
      'Ma Voiture Aménagée to osobisty blog: mój sposób podróżowania i spania w samochodzie, moje wybory i moja filozofia road tripu.',
    photoAlt: 'Cédric na skraju klifu o zachodzie słońca',
    intro:
      'Nazywam się Cédric. Jestem inżynierem oprogramowania i często wyruszam urządzonym samochodem na południe Francji, w góry, nad morze lub na wieś.',
    blogTitle: 'Osobisty blog',
    blogText:
      'Ma Voiture Aménagée to osobisty blog. Opowiadam w nim o moim sposobie podróżowania i spania w samochodzie, takim, jakiego doświadczam w drodze. To, co piszę, wyraża tylko moje zdanie: to moje doświadczenia, a nie reguły.',
    philosophyTitle: 'Moja filozofia road tripu',
    philosophyText:
      'Moją filozofię road tripu da się ująć w kilku słowach: „No-kit”, minimalizm, dyskrecja i szacunek dla natury. Zabieram niewiele, niczego nie montuję na stałe w samochodzie, zachowuję dyskrecję tam, gdzie śpię, i zostawiam każde miejsce takim, jakim je zastałem.',
    choiceTitle: 'Moje wybory, nie reguły.',
    choiceText:
      'Nie podróżuję ani z namiotem dachowym, ani z modułem do zabudowy: z prostoty i zamiłowania do minimalizmu, a także dla spokoju ducha, by niczym się nie obciążać. To mój wybór. Każdy podróżuje tak, jak chce, a te rozwiązania mogą być dobre dla ciebie.',
    siteTitle: 'Co tu znajdziesz',
    site: {
      practiceIntro: 'Co tu znajdziesz:',
      practice: [
        'dwa lata praktyki w urządzaniu samochodów i w podróżach typu road trip,',
        'poszukiwania dotyczące nauki, prawa i relacji z doświadczeń,',
        'testy sprzętu przeprowadzone w prawdziwych warunkach.',
      ],
      knowledge: (size: { concepts: string; testimonies: string } | null) =>
        `Dzięki tej pracy zbudowałem bazę wiedzy obejmującą ${size ? `ponad ${size.concepts} pojęć i ${size.testimonies} relacji z doświadczeń` : 'kilkaset pojęć i relacji z doświadczeń'} dotyczących urządzania samochodów.`,
      aiIntro: 'Korzystam ze sztucznej inteligencji na tej stronie, aby:',
      ai: [
        'uporządkować całą tę wiedzę w grafowej bazie danych (bazie, która łączy pojęcia ze sobą),',
        'przekształcać wiedzę w strony internetowe, przetłumaczone na 7 języków,',
        'prowadzić zaawansowane wyszukiwanie za pomocą RAG (Retrieval-Augmented Generation: modele AI przeznaczone do wyszukiwania rozszerzonego),',
        'oferować ci asystenta, Léo, który opiera się na tym RAG, odpowiadając na twoje pytania (jego odpowiedzi nie mówią w moim imieniu).',
      ],
      review:
        'Sprawdzam strony jedna po drugiej, po francusku: sprawdzona strona o tym informuje i podaje datę.',
    },
    contactTitle: 'Kontakt',
    contactText: 'Pytanie, uwaga, zauważony błąd? Napisz do mnie przez formularz.',
    followText: 'Aby śledzić moje wyprawy i nowości na stronie:',
  },
  footer: {
    linksLabel: 'Informacje o stronie',
    followTitle: 'Obserwuj mnie',
    followLabel: 'Obserwuj Ma Voiture Aménagée',
    photoTerms: 'Warunki korzystania ze zdjęć',
    legal: 'Nota prawna',
    privacy: 'Prywatność',
    cookies: 'Zarządzaj plikami cookie',
    copyright: (year: number) => `© ${year} Ma Voiture Aménagée`,
    amazonDisclosure: 'Jako partner Amazon zarabiam na kwalifikujących się zakupach.',
    inFrench: ' (po francusku)',
  },
  privacy: {
    page: {
      title: 'Prywatność',
      description: 'Co przechowuje Ma Voiture Aménagée, dlaczego i jak długo.',
      updated: 'Ostatnia aktualizacja: 2 stycznia 2027',
      body: `
## W skrócie

Stronę można czytać bez konta, nie wyświetla ona reklam i wczytuje Google Analytics tylko za twoją zgodą. Sama mierzy swoją oglądalność, anonimowo, w ramach, które CNIL zwalnia z obowiązku zgody; możesz się temu sprzeciwić na dole tej strony. Liczy też odwiedziny za pomocą PostHog: anonimowo i bez plików cookie, a szczegółowo tylko za twoją zgodą (zob. „Statystyki odwiedzin”). Administratorem danych jest wydawca strony.

## Pytania do asystenta i wyszukiwania

Gdy zadajesz pytanie asystentowi lub coś wyszukujesz, strona przechowuje treść pytania i znalezione artykuły przez 12 miesięcy. Służą one do liczenia pytań w ciągu dnia, prowadzenia historii twoich pytań, monitorowania jakości usługi, przeprowadzenia audytu w razie problemu i pisania brakujących artykułów. Twój adres IP nigdy nie jest przechowywany: bez konta pytanie jest powiązane ze skrótem twojego adresu, odnawianym codziennie, który nie pozwala go odtworzyć.

Każda odpowiedź jest również przechowywana przez 12 miesięcy, wraz z pytaniem, w takiej postaci, w jakiej została zredagowana, na potrzeby twojej historii, jakości usługi i audytów. Nigdy nie jest publikowana ani ponownie wykorzystywana jako źródło strony. Twoja strefa wyświetla pytania zadane po zalogowaniu.

Odpowiedzi redaguje Gemini, model sztucznej inteligencji Google, w Vertex AI, w Unii Europejskiej. Twoje pytanie jest mu przekazywane wraz z fragmentami artykułów, bez identyfikatora twojego konta; Google nie używa go do trenowania swoich modeli. Nie wpisuj w pytaniach żadnych danych osobowych.

Przetwarzanie to opiera się na prawnie uzasadnionym interesie wydawcy, polegającym na odpowiadaniu na pytania odwiedzających i ochronie usługi przed nadużyciami.

## Wiadomości do autora

Gdy piszesz przez stronę „Kontakt”, serwis przechowuje temat, twoją wiadomość, twój adres e-mail, twoje imię i nazwisko, jeśli je podasz, oraz język strony przez 12 miesięcy, a potem je usuwa. Służą one wyłącznie do udzielenia ci odpowiedzi, za twoją zgodą, którą możesz w każdej chwili wycofać, pisząc w ten sam sposób. Nigdy nie są wykorzystywane do reklam, przekazywane osobom trzecim ani udostępniane asystentowi.

## Konta

Bezpłatne konto pozwala zadawać więcej pytań dziennie. Zarządza nim Firebase Authentication, usługa Google, która przechowuje twój adres e-mail, twoje hasło w postaci niepozwalającej go odtworzyć lub powiązanie z twoim kontem Google, a także daty utworzenia konta i logowania. Tylko na stronie logowania skrypt Google (Google Identity Services) proponuje ci kontynuowanie za pomocą konta Google z twojej przeglądarki; Google otrzymuje wtedy adres twojego urządzenia, jak w przypadku każdej strony, którą obsługuje.

Po zalogowaniu strona zapisuje plik cookie sesji, \`__session\`, na maksymalnie 14 dni; „Wyloguj się” go usuwa. „Usuń moje konto”, na stronie twojego konta, usuwa twoje konto i treść twoich odpowiedzi, odłącza jego identyfikator od twoich pytań i ocen oraz usuwa twoje komentarze.

## Oceny

Ocen i komentarzy nie ma już od grudnia 2026 roku. Te już wystawione są usuwane 12 miesięcy po ich dacie albo tracą twój identyfikator i swój komentarz, gdy tylko usuniesz konto. Nigdy nie były publikowane na stronie.

## Wybór wyglądu

Plik cookie \`theme\` zapamiętuje wybrany przez ciebie tryb jasny lub ciemny przez rok. Służy tylko do tego. Plik cookie \`language\` zapamiętuje przez rok język wybrany przez ciebie w wyborze języka; służy tylko do otwierania strony głównej w tym języku. Plik cookie \`annonces-fermees\` zapamiętuje już wyświetlone ci ogłoszenia z banera u góry stron, do końca każdego z nich; służy tylko do tego, by ich więcej nie pokazywać. Plik cookie \`ma-liste\` zapamiętuje przez rok to, co zaznaczasz i wybierasz na „Mojej liście”, oraz wpisane tam przez ciebie uwagi; służy tylko do tego, by przywrócić ci listę przy następnej wizycie, strona nie przechowuje jej kopii, a „Wyczyść” nad listą usuwa ten plik.

Twoje odpowiedzi w [Sprawdź moją zabudowę](/pl/sprawdz-zabudowe) i ich data zostają w twojej przeglądarce (\`mva.layout-check\`): służą tylko do tego, by pokazać ci ponownie wynik, strona nigdy ich nie otrzymuje, a „Zacznij od nowa” na dole strony je usuwa.

## Narzędzia śledzące strony

Strona zapisuje wyłącznie narzędzia śledzące zwolnione z obowiązku zgody, każde do jednego celu:

- **Logowanie:** plik cookie \`__session\`, zapisywany tylko wtedy, gdy się logujesz (zob. „Konta”).
- **Bezpieczeństwo:** limit liczby pytań i pomiarów na adres oraz techniczne dzienniki serwera, przechowywane od 6 do 12 miesięcy.
- **Preferencje:** pliki cookie \`theme\`, \`language\`, \`annonces-fermees\` i \`ma-liste\` oraz twój wybór dotyczący pomiaru (\`mva.measure\`), twoje odpowiedzi (\`mva.layout-check\`) oraz dwa znaczniki bez daty i bez identyfikatora (\`mva.session\`, \`mva.revisit\`), które mówią, czy już tu byłeś, aby przeglądarka proponowała instalację strony dopiero od drugiej wizyty.
- **Pomiar oglądalności:** identyfikatory \`mva.visitor\` i \`mva.visit\` (zob. „Pomiar oglądalności”).

Tylko za twoją zgodą: pliki cookie i pamięć PostHog oraz pliki cookie Google Analytics (\`_ga\`, \`_ga_<identyfikator>\`) na potrzeby statystyk odwiedzin (zob. „Statystyki odwiedzin”). Bez twojej zgody PostHog przechowuje w przeglądarce tylko ten wybór. Twój wybór jest przechowywany przez 6 miesięcy w przeglądarce (\`mva.consent\`), a potem pytamy ponownie; link „Zarządzaj plikami cookie”, na dole tej strony, pozwala go zmienić w dowolnym momencie.

## Aplikacja dla ChatGPT

Aplikacja Ma Voiture Aménagée w ChatGPT ma własne warunki i własną politykę prywatności: [Aplikacja Ma Voiture Aménagée w ChatGPT](/application-chatgpt).

## Twoje prawa

Możesz zażądać dostępu do swoich danych, ich sprostowania lub usunięcia, pisząc przez [stronę kontaktową](/pl/kontakt), oraz wnieść skargę do CNIL (https://www.cnil.fr).

## Pomiar oglądalności

Strona sama liczy swoje odwiedziny z jednego tylko powodu: by wiedzieć, które strony są czytane i do którego miejsca, aby je ulepszać. Te dane nigdy nie służą reklamie, nigdy nie są przekazywane osobom trzecim ani zestawiane z innym źródłem i nie tworzą żadnego profilu: odczytuje się je wyłącznie w postaci sum.

Przy każdej wyświetlonej stronie twoja przeglądarka wysyła do strony: adres strony, poprzednią stronę wizyty, domenę strony, z której przychodzisz (bez pełnego adresu jej podstrony), parametry kampanii z adresu (\`utm_…\` oraz krótki kod \`cf\` wizytówki lub aplikacji, taki sam dla wszystkich, którzy z niego korzystają; pozostałe, jak \`gclid\`, są usuwane przed wysłaniem), rodzaj urządzenia, rodzinę przeglądarki, przybliżoną szerokość ekranu, czas aktywnego czytania, do którego miejsca przeczytałeś, przeczytane części strony, listy „Zestawów do wyposażenia się” wyświetlone i pozostające na ekranie, otwarcie menu produktu wymienionego w tekście oraz kliknięcia w linki strony, produktów i list. Żaden wpisany przez ciebie tekst nie jest wysyłany, a twój adres IP nigdy nie jest przechowywany: służy w danej chwili tylko do ograniczenia liczby wysyłek.

Twoja przeglądarka przechowuje losowo wygenerowany identyfikator, właściwy tylko dla tej strony (\`mva.visitor\`, w jej pamięci lokalnej), przez maksymalnie 13 miesięcy od jego utworzenia, bez przedłużania, oraz identyfikator wizyty (\`mva.visit\`) do zamknięcia karty lub 30 minut bez aktywności. Zalogowany czy nie, jesteś liczony w ten sam sposób: pomiar nigdy nie jest powiązany z twoim kontem. Pomiary są przechowywane przez maksymalnie 25 miesięcy, a następnie usuwane.

Możesz odmówić pomiaru za pomocą przycisku poniżej: twoja przeglądarka zapamiętuje ten wybór (\`mva.measure\`) i niczego więcej nie wysyła. Jeśli twoja przeglądarka wysyła sygnał *Global Privacy Control*, oznacza on odmowę, bez dalszych kroków.

## Statystyki odwiedzin

Jeśli zaakceptujesz „Statystyki odwiedzin” (przycisk „Akceptuj” lub „Ustawienia”), strona włącza PostHog, narzędzie statystyczne hostowane w Unii Europejskiej i wywoływane przez adres strony. Rejestruje ono wyświetlone strony i ścieżkę na stronie, w tym zapis nawigacji (przewijanie, kliknięcia), by zrozumieć, gdzie strony cię gubią. Wszystko, co wpisujesz, jest w nim maskowane. Opisane powyżej pomiary strony są mu również przekazywane, bez ich identyfikatorów. Bez twojej zgody PostHog jedynie anonimowo liczy twoją wizytę: nie zapisuje żadnego pliku cookie, przechowuje w przeglądarce tylko twój wybór, nie nagrywa przeglądania i nie rozpoznaje cię z dnia na dzień (liczy odwiedzających za pomocą skrótu obliczanego na jego serwerach i odnawianego codziennie). Niezależnie od tej zgody PostHog otrzymuje też błędy techniczne stron (komunikat błędu, stronę, przeglądarkę), aby można je było naprawić. Możesz wycofać zgodę za pomocą „Zarządzaj plikami cookie”, na dole tej strony, a nagrywanie natychmiast się zatrzymuje. Przycisk „Nie mierz moich odwiedzin” powyżej zatrzymuje też to anonimowe liczenie, a sygnał *Global Privacy Control* oznacza odmowę obu.

Za tą samą zgodą strona wczytuje też Google Analytics, narzędzie statystyczne Google (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlandia), którego nigdy nie wywołuje bez tej zgody. Google Analytics otrzymuje wyświetlone strony, przewijanie, kliknięcia prowadzące do innych stron, w tym linki do produktów, stronę, z której przychodzisz, typ urządzenia i przybliżoną lokalizację ustaloną na podstawie adresu IP, którego nie przechowuje. Zapisuje pliki cookie \`_ga\` i \`_ga_<identyfikator>\`, przechowywane najwyżej 13 miesięcy, a jego dane są przechowywane 14 miesięcy. Strona nie włącza w nim ani sygnałów Google, ani reklam spersonalizowanych: używa go tylko do liczenia odwiedzin, ustalania, skąd pochodzą, razem z Search Console i Google Ads, oraz do ulepszania swoich stron. Google może przetwarzać te dane w Stanach Zjednoczonych, w ramach Data Privacy Framework między Unią Europejską a Stanami Zjednoczonymi. Jeśli wycofasz zgodę przyciskiem „Zarządzaj plikami cookie”, Google Analytics od razu się zatrzymuje, a jego pliki cookie są usuwane; sygnał *Global Privacy Control* również nie pozwala go wczytać.

## Google AdSense

Strona przygotowuje się do wyświetlania reklam i w tym celu wczytuje skrypt Google AdSense (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlandia). Google otrzymuje wtedy adres IP twojego urządzenia i adres strony, jak w przypadku każdego pliku, który udostępnia. Na razie żadna reklama nie jest pobierana ani wyświetlana, a skrypt nie jest wczytywany, jeśli twoja przeglądarka wysyła sygnał *Global Privacy Control*. Przed wyświetleniem jakiejkolwiek reklamy poprosimy cię o zgodę.
`,
    },
    translationNotice: 'Tłumaczenie ma charakter informacyjny; wiążąca jest wersja francuska.',
    frenchVersion: 'Przeczytaj wersję francuską',
  },
  panorama: {
    open: 'Powiększ zdjęcie 360 stopni',
    close: 'Zamknij zdjęcie 360 stopni',
  },

  slideshow: {
    label: 'Pokaz zdjęć',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Zamknij pokaz zdjęć',
    previous: 'Poprzednie zdjęcie',
    next: 'Następne zdjęcie',
    page: 'Zobacz kartę zdjęcia',
  },

  consent: {
    title: 'Małe ciasteczko?',
    text: 'Strona używa plików cookie niezbędnych do jej działania oraz, za twoją zgodą, statystyk odwiedzin.',
    why: 'Ma Voiture Aménagée pisze pasjonat, bez reklam: wiedza o tym, które strony ci służą i gdzie przestajesz czytać, pozwala je ulepszać.',
    continueWithoutAccepting: 'Kontynuuj bez akceptacji',
    configure: 'Wybierz',
    accept: 'Akceptuj',
    settingsTitle: 'Twoje preferencje',
    essentials: 'Niezbędne',
    essentialsDescription:
      'Logowanie do konta, bezpieczeństwo i twoje preferencje. Zawsze aktywne.',
    statistics: 'Statystyki odwiedzin',
    statisticsDescription:
      'Przeczytane strony i ścieżka na stronie, rejestrowane przez PostHog (Unia Europejska) i Google Analytics (Google), bez tego, co wpisujesz.',
    cancel: 'Anuluj',
    validate: 'Zatwierdź',
  },
  measure: {
    measured: 'Twoje odwiedziny są mierzone anonimowo.',
    refused: 'Twoje odwiedziny nie są mierzone w tej przeglądarce.',
    privacySignal:
      'Twoja przeglądarka wysyła sygnał Global Privacy Control: twoje odwiedziny nie są mierzone.',
    refuse: 'Nie mierz moich odwiedzin',
    resume: 'Wznów pomiar',
  },
  errors: {
    notFoundTitle: 'Nie znaleziono strony',
    notFoundText: 'Ta strona nie istnieje albo już nie istnieje. Przewodniki na ciebie czekają.',
    errorTitle: 'Wystąpił błąd',
    errorText: 'Strona ma problem. Spróbuj ponownie za chwilę.',
    retry: 'Spróbuj ponownie',
    home: 'Powrót do strony głównej',
  },
  safetySign: {
    title: 'Bezpieczeństwo w aucie kempingowym',
    more: 'Dowiedz się więcej',
    rules: {
      windows: 'Szyby zawsze uchylone',
      engine: 'Silnik wyłączony',
      fire: 'Zakaz gazu i ognia',
      heater: 'Bez ogrzewania dodatkowego',
      wood: 'Bez desek podczas jazdy',
    },
  },
};
