/** The texts of the pages of the author (AUTH-01, DEC-380), in Polish. */
import type { AuthorMessages } from './author.fr';

export const authorMessages: AuthorMessages = {
  navigation: {
    label: 'Strony autora',
    about: 'Moja droga zawodowa',
    architect: 'Architekt AI',
    services: 'Usługi',
    partners: 'Współpraca',
    contact: 'Kontakt',
  },
  architect: {
    title: 'Architekt AI',
    metaDescription:
      'Jako architekt oprogramowania zaprojektowałem AI tej strony: graf wiedzy, RAG, asystenta w ścisłych ramach i serwer MCP. Studium przypadku i CV.',
    intro:
      'Od dziesięciu lat jestem architektem oprogramowania. Ta strona to także mój projekt z zakresu sztucznej inteligencji: zaprojektowałem ją od początku do końca, a oto jak działa.',
    figures: ({ concepts, relations }) =>
      `Dziś graf liczy ponad ${concepts} pojęć i ${relations} relacji.`,
    linkedin: 'Mój profil na LinkedIn',
    sections: [
      {
        title: 'Problem do rozwiązania',
        paragraphs: [
          'Asystent ogólnego przeznaczenia odpowiada z pewnością siebie, nawet gdy nie wie. Gdy śpi się w samochodzie, błąd może być niebezpieczny: kuchenka zapalona w kabinie, szyby zamknięte przez całą noc. Potrzebny był więc asystent, który opiera się na sprawdzonej wiedzy i mówi, czego nie wie.',
        ],
      },
      {
        title: 'Co zbudowałem',
        items: [
          'Graf wiedzy: każde pojęcie ma swoją kartę, powiązaną z innymi, wraz ze źródłami faktów. Ontologia (lista typów kart i dozwolonych powiązań) kontroluje go przed każdą wysyłką.',
          'Wyszukiwanie rozszerzone (RAG): pytanie znajduje najbliższe pojęcia, podąża za ich powiązaniami w grafie, a potem dwa wyspecjalizowane modele porządkują wyniki.',
          'Asystent w ścisłych ramach: Léo pisze na podstawie tych wyników, zgodnie z zasadami bezpieczeństwa, prawa i ochrony danych. Ostrzeżenia dodaje kod, a nie model.',
          'Strona w ośmiu językach: jeden model tłumaczy, drugi sprawdza, a automatyczne kontrole weryfikują każdą stronę.',
          'Serwer MCP: inni asystenci, na przykład ChatGPT, mogą odpytywać bazę.',
          'Własny, anonimowy pomiar oglądalności.',
        ],
      },
      {
        title: 'Moje wybory',
        items: [
          'To, co musi być bezpieczne, jest zapisane w kodzie i przetestowane; model tylko pisze.',
          'Pytanie bez odpowiedzi jest zapisywane: pokazuje, czego brakuje w bazie.',
          'Niewiele elementów: Next.js, funkcje Google Cloud i Firestore, bez serwera do utrzymywania.',
          'Programuję z agentami AI, takimi jak Claude Code, których prowadzę za pomocą specyfikacji, spisanych reguł i testów.',
        ],
      },
      {
        title: 'Doświadczenie',
        items: [
          'Od 2018 roku architekt oprogramowania Java, specjalista od API, w Airbusie: stworzenie aplikacji webowej zarządzającej API platformy (katalog, konfiguracje, przeglądy bezpieczeństwa, wdrożenia, monitoring, prawa dostępu), a następnie jej utrzymanie. Lider techniczny zespołu od 3 do 7 programistów, we Francji i w Indiach.',
          '2016-2017, lider techniczny Java w bankowości: wdrożenie międzynarodowego rozwiązania, zabezpieczonego wspólnie z ekspertami wewnętrznymi i zewnętrznymi. Szef 5-osobowego zespołu backendowego.',
          '2015-2016, lider techniczny Java w sektorze kosmicznym: architektura oprogramowania modelującego ładunki użyteczne satelitów telekomunikacyjnych. Szef 4-osobowego zespołu europejskiego.',
          '2011-2012, kierownik wsparcia informatycznego i architekt oprogramowania w telekomunikacji: wsparcie dla europejskich spółek zależnych, po angielsku, oraz prowadzenie projektów Java z udziałem od 2 do 4 osób.',
          'Od 2025 roku architekt oprogramowania TypeScript i AI przy własnych projektach, w tym tej stronie.',
          '2012-2018, porucznik rezerwy operacyjnej francuskiej Gendarmerie (żandarmerii): dowodzenie około pięćdziesięcioma rezerwistami podczas dużych wydarzeń.',
          '2011, kierownik techniczny projektu ARES, nagrodzonego przez Dyrekcję Generalną francuskiej Gendarmerie.',
        ],
      },
      {
        title: 'Umiejętności',
        items: [
          'Języki: Java, TypeScript, JavaScript, SQL, HTML.',
          'Frameworki: Spring Boot, Spring Cloud, NestJS, Next.js, React.',
          'AI: GraphRAG, embeddingi i reranking, Gemini, Claude, serwery MCP, modele lokalne.',
          'Narzędzia: Google Cloud, Firebase, AWS, Docker, PostgreSQL, Git, Jenkins, SonarQube, Artifactory.',
        ],
      },
      {
        title: 'Wykształcenie',
        items: [
          '2007: dyplom inżyniera informatyki uczelni 3iL, specjalność bezpieczeństwo informatyczne (druga lokata na roku).',
          '2004: licence professionnelle (licencjat o profilu zawodowym), tworzenie rozwiązań internetowych i intranetowych (druga lokata na roku).',
          '2003: DUT z informatyki (dwuletni uniwersytecki dyplom technologiczny) (pierwsza lokata na roku).',
        ],
      },
    ],
    button: 'Napisz w sprawie pracy',
  },
  services: {
    title: 'Usługi',
    metaDescription:
      'Osobista odpowiedź na twoje pytania o urządzony samochód i wspólne wyprawy z innymi podróżnikami od 2027 roku. Wszystko za darmo.',
    intro: 'Strona niczego nie sprzedaje: to, co tu proponuję, jest darmowe i robię to z pasji.',
    sections: [
      {
        title: 'Odpowiedzi na twoje pytania',
        paragraphs: [
          'Wahasz się między dwoma sposobami spania albo twojego samochodu nie ma w poradnikach? Jeśli strona i Léo nie wystarczą, napisz do mnie: odpowiem ci e-mailem.',
          'Dzielę się swoim doświadczeniem. W sprawach ubezpieczenia, przepisów czy bezpieczeństwa twojego pojazdu rozstrzygają ubezpieczyciel i instrukcja producenta.',
        ],
      },
      {
        title: 'Ruszajmy razem',
        paragraphs: [
          'Od początku 2027 roku będę organizować darmowe wspólne wyprawy z aplikacją Frimake. Każdy podróżuje własnym pojazdem i sam za siebie odpowiada.',
          'Aby dostać wiadomość o następnej wyprawie, napisz do mnie i wybierz temat „Wspólne wyprawy”.',
        ],
      },
    ],
    button: 'Napisz do mnie',
  },
  partners: {
    title: 'Współpraca',
    metaDescription:
      'Marki i producenci: co może ci dać Ma Voiture Aménagée, testy w prawdziwych warunkach i strona w ośmiu językach.',
    intro:
      'Produkujesz lub sprzedajesz sprzęt przydatny do spania i podróżowania w samochodzie? Oto co strona może dać twojej marce.',
    audience: visits =>
      `Strona ma ponad ${visits} odwiedzin miesięcznie, w przeliczeniu z ostatnich 7 zmierzonych dni, według jej własnego pomiaru oglądalności.`,
    sections: [
      {
        title: 'Co daje ci strona',
        items: [
          'Czytelników, którzy szykują się do zakupu: chcą wiedzieć, jak spać i gotować w samochodzie oraz jak oświetlić jego wnętrze.',
          'Praktyczne poradniki, strony o poszczególnych modelach aut i road tripy, w ośmiu językach.',
          'Dokładną znajomość potrzeb, czerpaną z pytań, które czytelnicy zadają asystentowi strony, bez żadnych danych osobowych.',
        ],
      },
      {
        title: 'Co możemy zrobić',
        items: [
          'Test twojego produktu w prawdziwych warunkach, w trasie, z moimi własnymi zdjęciami.',
          'Miejsce w poradnikach, w których twój produkt naprawdę odpowiada na potrzebę czytelnika.',
          'Film lub Short, który pokazuje go w użyciu.',
        ],
      },
      {
        title: 'Jak pracuję',
        paragraphs: [
          'Przedstawiam tylko sprzęt, którego używam lub który przetestowałem, z jego zaletami i ograniczeniami. O współpracy zawsze informuję czytelnika: to właśnie nadaje wartość rekomendacji.',
        ],
      },
    ],
    button: 'Zaproponuj współpracę',
  },
  contact: {
    title: 'Kontakt',
    metaDescription:
      'Napisz do Cédrica: pytanie o twój urządzony samochód, oferta pracy, współpraca lub najbliższe wyprawy.',
    intro:
      'Czytam każdą wiadomość i odpowiadam e-mailem. Odpowiadam po francusku lub po angielsku.',
    subjectLabel: 'Temat',
    subjects: {
      project: 'Pytanie o mój projekt',
      hiring: 'Oferta pracy',
      partnership: 'Współpraca',
      trips: 'Wspólne wyprawy',
      other: 'Inne',
    },
    nameLabel: 'Imię i nazwisko (opcjonalnie)',
    emailLabel: 'Twój adres e-mail',
    messageLabel: 'Twoja wiadomość',
    messageHelper: 'Od 10 do 5000 znaków.',
    consent:
      'Zgadzam się, aby mój adres i wiadomość były przechowywane przez 12 miesięcy, wyłącznie po to, by mi odpowiedzieć.',
    requiredNote: '* Pola wymagane',
    submit: 'Wyślij',
    sending: 'Wysyłanie…',
    sent: 'Dziękuję, twoja wiadomość została wysłana.',
    invalid: 'Sprawdź swój adres e-mail i napisz wiadomość o długości co najmniej 10 znaków.',
    rateLimited: 'Ostatnio wysłano od ciebie kilka wiadomości. Spróbuj ponownie za kilka minut.',
    error: 'Na razie nie udało się wysłać wiadomości. Spróbuj ponownie za kilka minut.',
  },
  sheetLine: {
    question: 'Nie ma tu odpowiedzi na twoje pytanie?',
    leo: 'Zapytaj Léo',
    or: ' lub',
    write: 'napisz do mnie',
  },
  writeToAuthor: 'Napisz do Cédrica',
};
