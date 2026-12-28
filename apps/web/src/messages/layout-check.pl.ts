/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418), in Polish, in the shape of the French ones.
 */
import type { LayoutCheckMessages } from './layout-check.fr';

export const layoutCheckMessages: LayoutCheckMessages = {
  title: 'Sprawdź moją zabudowę',
  metaTitle: 'Sprawdź zabudowę mojego auta',
  description:
    'Łóżko, schowki, ciężar, powietrze, ogrzewanie, prąd: odpowiedz na kilka pytań i zobacz, co poprawić w swoim przerobionym aucie.',
  intro:
    'Jedno pytanie na raz, o twoje przerobione auto. Na końcu zobaczysz, co poprawić, co sprawdzić i co jest już dobrze zrobione.',
  shortNotice: 'Ten wynik to pomoc: zawsze rozstrzygają instrukcja producenta i prawo.',
  notice:
    'Ten wynik to pomoc przygotowana na podstawie twoich odpowiedzi. Nie zastępuje instrukcji producenta ani prawa i nie wiąże policji, stacji kontroli pojazdów ani twojego ubezpieczyciela. W razie wątpliwości zapytaj ich przed wyjazdem.',
  memory: 'Twoje odpowiedzi zostają w tej przeglądarce: strona nigdy ich nie otrzymuje.',
  car: 'Czy twoje auto ma coś z tej listy? Jeśli nie, od razu zacznij.',
  start: 'Zacznij',
  position: (rank, count) => `Pytanie ${rank} z ${count}`,
  severalChoices: 'Możesz wybrać kilka odpowiedzi',
  previous: 'Wstecz',
  next: 'Dalej',
  later: 'Dalej, poprawię to później',
  lesson: 'Przeczytaj lekcję',
  severities: { danger: 'Niebezpieczeństwo', important: 'Ważne', notice: 'Warto wiedzieć' },
  insteadLabel: 'Zamiast tego:',
  resultTitle: 'Twój wynik',
  answeredOn: date => `Na podstawie twoich odpowiedzi, ${date}.`,
  toFix: 'Do poprawienia',
  nothingToFix: 'Według twoich odpowiedzi nie ma nic do poprawienia.',
  toCheck: 'Do sprawdzenia',
  toCheckHelp:
    'Obejrzyj te punkty w swoim aucie i w instrukcji, a potem wróć i odpowiedz na pytanie.',
  done: 'Już dobrze zrobione',
  review: 'Wróć do pytania',
  gearList: 'Przygotuj moją listę',
  erase: 'Usuń moje odpowiedzi',
  questions: {
    sleepers: 'Kto śpi w aucie?',
    'air-for-three': 'Przy trzech osobach lub więcej: jak w nocy wpada powietrze?',
    'bed-on-the-road': 'Co dzieje się z łóżkiem na czas jazdy?',
    'heavy-loads': 'Co trzyma ciężkie ładunki (akumulator, wodę, lodówkę)?',
    overhead: 'Co jest nad głowami?',
    bench: 'Tylna kanapa i pasy?',
    'front-seats': 'Przednie fotele?',
    belts: 'Czy w drodze każdy ma swoje siedzenie i pas?',
    bulkhead: 'Auto dostawcze: przegroda za fotelami?',
    weight: 'Gdzie jest ciężar?',
    view: 'Co widzisz zza kierownicy?',
    'outside-load': 'Bagażnik rowerowy lub zewnętrzny box: co zasłania?',
    cooking: 'Gdzie gotujesz?',
    warmth: 'Skąd masz ciepło w nocy?',
    air: 'Jak w nocy wymienia się powietrze?',
    carried: 'Co przewozisz w kabinie?',
    power: 'Skąd bierze się prąd?',
    bodywork: 'Nadwozie, dokumenty i drzwi?',
  },
  choices: {
    van: 'Fabryczna przegroda za fotelami: to auto dostawcze',
    rack: 'Bagażnik rowerowy lub zewnętrzny box',
    unsure: 'Nie wiem',
    'one-adult': 'Jedna osoba dorosła',
    'two-adults': 'Dwie osoby dorosłe',
    'adults-and-child': 'Dorośli i dziecko',
    'three-or-more': 'Trzy osoby lub więcej',
    I1: 'Samo dziecko',
    'wide-openings': 'Kilka szerszych otworów',
    E9: 'Tak jak przy dwóch osobach',
    'mattress-stowed': 'Materac lub pianka, schowane',
    'board-stowed':
      'Deska, stelaż lub skrzynia, rozłożone i zaklinowane w bagażniku, z podniesioną kanapą',
    A1: 'Deska lub stelaż zostaje na miejscu',
    A2: 'Skrzynia lub łóżko, które zostaje rozłożone',
    straps: 'Pasy w punktach mocowania',
    'nothing-heavy': 'Nic ciężkiego na pokładzie',
    A3: 'Gumki, ekspandery lub sznurek',
    A5: 'Nic',
    'nothing-rigid': 'Nic sztywnego',
    A4: 'Półka, stolik lub deska',
    'bench-original': 'Fabryczne, na swoim miejscu',
    'seats-removed': 'Siedzenia wyjęte tak, jak przewiduje instrukcja',
    B1: 'Zdemontowane wbrew instrukcji',
    B3: 'Mebel lub łóżko przymocowane do ich punktów kotwienia',
    'front-original': 'Fabryczne, nic przed poduszkami powietrznymi',
    B5: 'Fotel zdemontowany',
    B7: 'Pokrowiec lub wyposażenie na poduszce powietrznej',
    B9: 'Metalowa klamra przy zagłówku',
    'belt-for-all': 'Tak, razem z fotelikiem dziecięcym',
    B10: 'Nie',
    I2: 'Nie ma już miejsca na fotelik dziecięcy',
    'bulkhead-in-place': 'Na swoim miejscu',
    B4: 'Wyjęta',
    'weight-low': 'Nisko, rozłożony, poniżej maksymalnej masy z dowodu rejestracyjnego',
    C1: 'Wysoko',
    C4: 'Dach obciążony ponad limit z instrukcji',
    C2: 'Tylko po jednej stronie',
    C3: 'Daleko z tyłu',
    C5: 'Powyżej maksymalnej masy',
    'view-clear': 'Wszystko',
    'view-mirrors': 'Tył jest zasłonięty, ale oba lusterka boczne są odsłonięte',
    D1: 'Przyciemniona szyba czołowa lub przednie szyby boczne',
    D2: 'Zasłonięty tył bez tych lusterek',
    D3: 'Zasłona, której nie da się zdjąć',
    D4: 'Jakiś przedmiot przeszkadza przy kierownicy, pedałach lub dźwigni biegów',
    'load-hides-nothing': 'Nic i nie wystaje',
    D6: 'Tablicę rejestracyjną lub światła',
    D7: 'Wystaje poza dozwolone wymiary',
    outside: 'Na zewnątrz',
    'cold-meals': 'Zimne posiłki',
    electric: 'Odpowiednie urządzenie elektryczne',
    E1: 'Kuchenka w kabinie',
    E2: 'Kuchenka pod klapą bagażnika lub w drewnianym meblu',
    bedding: 'Śpiwór, koce',
    'fitted-heater': 'Ogrzewanie postojowe zamontowane przez fachowca',
    E3: 'Płomień lub piecyk',
    E4: 'Pracujący silnik',
    E5: 'Ogrzewanie na paliwo zamontowane samodzielnie',
    F5: 'Koc elektryczny',
    'windows-ajar': 'Uchylone szyby',
    'roof-open': 'Szyberdach otwarty przez całą noc',
    E8: 'Wszystko jest zamknięte albo zasłony blokują powietrze',
    'none-carried': 'Nic z tych rzeczy',
    E6: 'Butlę z gazem, zamontowaną lub podłączoną',
    E7: 'Paliwo',
    E10: 'Agregat prądotwórczy w aucie lub tuż przy nim',
    'no-power': 'Bez instalacji',
    'power-station': 'Stacja zasilania',
    'wired-battery': 'Dodatkowy akumulator z bezpiecznikiem i odpowiednimi kablami',
    F1: 'Akumulator bez bezpiecznika',
    F2: 'Przetwornica zbyt mocna dla gniazda 12 V',
    F3: 'Gołe lub zgniecione kable',
    untouched:
      'Nic nie przewiercono, tyle miejsc co w dowodzie rejestracyjnym, drzwi dostępne od środka',
    G1: 'Wiercenie lub przykręcony mebel',
    G4: 'Przeróbka bez homologacji',
    G5: 'Zmieniona liczba miejsc',
  },
  points: {
    A1: {
      why: 'Przy zderzeniu deska się nie ugina: nic jej nie zatrzymuje i przelatuje przez kabinę w jednym kawałku.',
      instead:
        'materac na mostku siedzeniowym (miękkiej podporze, która wypełnia lukę za siedzeniami); w przeciwnym razie rozkładana platforma, przypięta pasami w bagażniku przed jazdą, z podniesioną kanapą.',
    },
    A2: {
      why: 'Przy zderzeniu ciężki blok pozostawiony na miejscu leci do przodu.',
      instead:
        'skrzynia lub łóżko, które składa się i chowa do bagażnika przed wyjazdem, z podniesioną kanapą.',
    },
    A3: {
      why: 'Przy zderzeniu ładunek waży kilkadziesiąt razy więcej: gumka ani sznurek go nie utrzyma.',
      instead:
        'pasy mocujące przypięte do uchwytów w bagażniku, a ładunek nisko, przy podniesionej kanapie.',
    },
    A4: {
      why: 'Przy zderzeniu lub hamowaniu sztywny przedmiot spada z góry albo leci na wysokości głów.',
      instead:
        'sztywne i ciężkie rzeczy na podłodze, przy podniesionych oparciach; pod dachem tylko miękkie i lekkie, w siatce.',
    },
    A5: {
      why: 'Przy zderzeniu ciężki, luźny ładunek staje się pociskiem i może wyłamać oparcia.',
      instead:
        'miejsce na podłodze, przy podniesionych oparciach, i pasy w punktach mocowania podanych w instrukcji.',
    },
    B1: {
      why: 'Podniesione oparcie zatrzymuje ładunek przy zderzeniu, a zdemontowany pas nikogo już nie chroni.',
      instead:
        'zostawić kanapę i wszystkie pasy: złożyć ją na noc, podnieść przed jazdą. Wyjmuje się tylko siedzenia, które instrukcja określa jako wyjmowane.',
    },
    B3: {
      why: 'Te punkty kotwienia mają utrzymać osobę zapiętą w pas, a nie mebel.',
      instead:
        'wolnostojące łóżko, przypięte pasami do uchwytów w bagażniku; punkty kotwienia siedzeń i pasów służą tylko im.',
    },
    B4: {
      why: 'Bez przegrody przy zderzeniu nic nie oddziela ładunku od przednich foteli.',
      instead:
        'zostawić fabryczną przegrodę i zamocować każdy ładunek: przegroda nie zastępuje mocowania.',
    },
    B5: {
      why: 'Auto zaprojektowano i przetestowano z tym fotelem, jego pasem i poduszkami powietrznymi; mebel w tym miejscu nic z tego nie daje.',
      instead:
        'zostawić przedni fotel: na noc przesunąć go do przodu i odchylić, przed jazdą ustawić z powrotem.',
    },
    B7: {
      why: 'Poduszka powietrzna napełnia się w kilka milisekund: to, co jest przed nią, zostaje wyrzucone, a pokrowiec może ją zablokować.',
      instead:
        'zostawić wolne miejsca poduszek podane w instrukcji, często oznaczone AIRBAG lub SRS, i przed jazdą zdjąć to, co się tam znajduje.',
    },
    B9: {
      why: 'Przy zderzeniu metalowa klamra może zranić głowę lub szyję.',
      instead: 'pasek z plastikową klamrą zatrzaskową.',
    },
    B10: {
      why: 'Bez siedzenia i pasa nic nie zatrzyma pasażera. We Francji każdy podróżuje na siedzeniu, w zapiętym pasie.',
      instead:
        'zostawić jedno siedzenie i jeden pas dla każdego podróżnego; łóżko służy tylko na postoju.',
    },
    C1: {
      why: 'Ciężkie rzeczy umieszczone wysoko sprawiają, że auto łatwiej się przewraca, na zakręcie lub przy omijaniu.',
      instead: 'ciężkie rzeczy na podłodze, jak najniżej, przy podniesionych oparciach.',
    },
    C2: {
      why: 'Przy hamowaniu auto obciążone z jednej strony ściąga z toru jazdy.',
      instead: 'rozłożyć ładunek po lewej i prawej stronie.',
    },
    C3: {
      why: 'Ciężar daleko za tylnymi kołami odciąża przód: auto gorzej skręca.',
      instead:
        'przesunąć ciężkie rzeczy do przodu bagażnika, na podłogę, przy podniesionych oparciach.',
    },
    C4: {
      why: 'Dach ma ograniczoną nośność, podaną w instrukcji, a tyle ciężaru na górze pogarsza stabilność auta.',
      instead:
        'belki przeznaczone do tego auta i ładunek, razem z belkami, poniżej limitu z instrukcji.',
    },
    C5: {
      why: 'We Francji przekroczenie maksymalnej masy z dowodu rejestracyjnego (PTAC) jest wykroczeniem, a auto może zostać zatrzymane.',
      instead:
        'zsumować pasażerów, zabudowę, wodę i bagaże, a potem odciążyć auto, by zmieścić się w maksymalnej masie z dowodu rejestracyjnego.',
    },
    D1: {
      why: 'We Francji to zabronione: szyba czołowa i przednie szyby boczne muszą przepuszczać co najmniej 70% światła.',
      instead:
        'jasne szyby z przodu i zasłony zakładane wieczorem, a zdejmowane przed jazdą; przyciemnione mogą być tylko tylne szyby.',
    },
    D2: {
      why: 'We Francji kierowca musi móc obserwować drogę za sobą, bez względu na ładunek.',
      instead:
        'zabudowa poniżej dolnej krawędzi szyb; w przeciwnym razie oba lusterka boczne dobrze odsłonięte.',
    },
    D3: {
      why: 'Zasłona, która zostaje na szybie podczas jazdy, tworzy martwe pole.',
      instead: 'zasłony, które zakłada się wieczorem i zdejmuje przed wyjazdem.',
    },
    D4: {
      why: 'Kierowca nie może już swobodnie hamować, skręcać ani zmieniać biegów.',
      instead: 'łóżko, które kończy się za fotelem kierowcy, by jego miejsce było zawsze wolne.',
    },
    D6: {
      why: 'We Francji tablica musi pozostać czytelna, a tylne światła widoczne, pod groźbą mandatu.',
      instead: 'druga tablica i belka świetlna, widoczne za bagażnikiem lub boxem.',
    },
    D7: {
      why: 'Zbyt długi lub szeroki ładunek może uderzyć pieszego, rowerzystę albo inne auto.',
      instead:
        'we Francji nic, co wystaje z przodu, najwyżej 3 m z tyłu, najwyżej 2,55 m szerokości, wszystko solidnie zamocowane.',
    },
    E1: {
      why: 'Kuchenka zapalona w aucie grozi pożarem i tlenkiem węgla, śmiertelnym gazem bez zapachu.',
      instead:
        'kuchnia, którą wyjmuje się i zapala na zewnątrz; w aucie czajnik elektryczny zasilany ze stacji zasilania.',
    },
    E2: {
      why: 'Drewno, materac, tkanina i wykończenie klapy bagażnika mogą się zapalić.',
      instead:
        'kuchenka na zewnątrz, na stoliku, co najmniej 1 m od wszystkiego, co może się palić.',
    },
    E3: {
      why: 'Płomień w kabinie wydziela tlenek węgla, śmiertelny gaz, którego nie da się wyczuć.',
      instead: 'ogrzać się posłaniem: śpiwór na duży mróz, termofor, ciepła bielizna nocna.',
    },
    E4: {
      why: 'Spanie przy pracującym silniku grozi zatruciem spalinami, zwłaszcza gdy śnieg zatka rurę wydechową.',
      instead: 'ogrzać się posłaniem, a prąd na noc brać ze stacji zasilania.',
    },
    E5: {
      why: 'Z źle wykonanej instalacji może ulatniać się tlenek węgla, śmiertelny gaz bez zapachu.',
      instead:
        'ogrzewanie zamontowane i kontrolowane przez specjalistę, z czujnikiem tlenku węgla.',
    },
    E6: {
      why: 'Gaz jest cięższy od powietrza: przy wycieku gromadzi się przy podłodze i może wybuchnąć.',
      instead: 'butla podłączana i używana na zewnątrz, nigdy w aucie.',
    },
    E7: {
      why: 'Opary benzyny gromadzą się w zamkniętej przestrzeni i mogą się zapalić.',
      instead: 'trzymać paliwo poza kabiną, w wentylowanym pojemniku.',
    },
    E8: {
      why: 'Przy zamkniętych szybach powietrze się nie wymienia: gromadzi się CO2 z oddechu.',
      instead:
        'co najmniej jedna szyba uchylona przez całą noc, o co najmniej 1,5 cm, z zasłonami przepuszczającymi powietrze.',
    },
    E9: {
      why: 'Przy trzech osobach powietrze w aucie zużywa się dużo szybciej niż przy dwóch.',
      instead:
        'cztery szyby uchylone o co najmniej 2 cm albo dwie szyby otwarte co najmniej w jednej trzeciej.',
    },
    E10: {
      why: 'Agregat wydziela tlenek węgla, który wpada przez uchylone szyby.',
      instead: 'stacja zasilania ładowana z gniazdka, z panelu słonecznego lub w czasie jazdy.',
    },
    F1: {
      why: 'Bez bezpiecznika zwarcie nagrzewa kable i może wywołać pożar.',
      instead:
        'przenośna stacja zasilania, bez żadnych kabli do układania; w przeciwnym razie instalacja z bezpiecznikiem, powierzona fachowcowi.',
    },
    F2: {
      why: 'Zbyt mocna przetwornica (zamienia 12 V z auta na 230 V) przegrzewa gniazdo i grozi pożarem.',
      instead:
        'przetwornica poniżej limitu gniazda, podanego w instrukcji; gdy trzeba więcej mocy, stacja zasilania.',
    },
    F3: {
      why: 'Uszkodzony kabel może wywołać zwarcie i pożar.',
      instead:
        'nieuszkodzone kable, z dala od drzwi i prowadnic foteli, w obwodzie z bezpiecznikiem.',
    },
    F5: {
      why: 'Złożony lub wciśnięty pod materac koc elektryczny może się przegrzać i zapalić.',
      instead: 'śpiwór na duży mróz i termofor.',
    },
    G1: {
      why: 'We Francji zabudowa na stałe to szara strefa: ubezpieczyciel i stacja kontroli mogą ocenić ją różnie.',
      instead: 'wolnostojąca zabudowa, bez żadnego mocowania, którą wyjmuje się w kilka minut.',
    },
    G4: {
      why: 'We Francji poważna przeróbka wymaga nowej homologacji w urzędzie do spraw pojazdów (DREAL), a potem zmiany dowodu rejestracyjnego.',
      instead:
        'wolnostojąca zabudowa, która nie zmienia auta; w przeciwnym razie wniosek o homologację przed jazdą.',
    },
    G5: {
      why: 'We Francji dowód rejestracyjny podaje liczbę miejsc, a brakujące siedzenie odnotowuje się na przeglądzie technicznym.',
      instead: 'zostawić siedzenia albo zamontować je z powrotem w fabrycznych punktach kotwienia.',
    },
    I1: {
      why: 'Dziecko samo w aucie może dotknąć przyrządów albo zwolnić hamulec ręczny.',
      instead: 'dzieci śpią z osobą dorosłą.',
    },
    I2: {
      why: 'Bez swojego miejsca i pasa fotelik nie utrzyma już dziecka przy zderzeniu.',
      instead: 'zostawić wolne, razem z pasem, miejsce na fotelik dziecięcy.',
    },
  },
};
