/**
 * The texts that the visitors read, in German (DEC-299), in the shape of the French ones.
 */
import {
  counted,
  methodSentence,
  type MethodCounts,
  type MethodPageKind,
} from '@/text/method-sentence';
import type { Messages } from './fr';

export const messages: Messages = {
  site: {
    name: 'Mein Mini-Camper',
    byline: 'par Ma Voiture Aménagée',
    locale: 'de-DE',
    shortName: 'Mini-Camper',
    devName: 'MVA Dev',
    localName: 'MVA Local',
    shareImageAlt:
      'Grauer, ausgebauter SUV, Türen und Heckklappe offen auf einem Wiesenweg, Bett und Kissen sichtbar, herbstlicher Wald',
    homeTitle: 'Auto zum Schlafen ausbauen | Mein Mini-Camper',
    titleTemplate: '%s | Mein Mini-Camper',
    description:
      'Dein Auto ausbauen, ohne etwas zu bohren, ruhig darin schlafen und auf Roadtrip durch Frankreich gehen: praktische Ratgeber, von der Wahl der Matratze bis zur ersten Nacht.',
    author: 'Cédric',
  },
  slugs: {
    sheets: 'ratgeber',
    about: 'ueber-mich',
    architect: 'ki-architekt',
    services: 'angebote',
    partners: 'zusammenarbeit',
    contact: 'kontakt',
    chat: 'chat-mit-leo',
    privacy: 'datenschutz',
    gearList: 'meine-liste',
    layoutCheck: 'ausbau-pruefen',
    // DEC-303, DEC-317: the words of the sections of the whole site, `/de/wissen`.
    knowledge: 'wissen',
    roadtrips: 'roadtrips',
    photos: 'fotos',
    vehicles: 'autos',
    gear: 'ausruestung',
  },
  languages: {
    label: 'Sprache der Website',
  },
  // GLIST-02, DEC-330: « Ma liste », and « Sauvegarder » on a sheet (GLIST-05).
  gearList: {
    title: 'Meine Checkliste',
    close: 'Checkliste schließen',
    intro:
      'Hake ab, was du schon hast: Der Rest fehlt noch. Deine Checkliste wartet bei deinem nächsten Besuch hier auf dich.',
    unavailable: 'Die Checkliste ist gerade nicht verfügbar. Versuche es gleich noch einmal.',
    count: (ready: number, total: number) => `Bereit: ${ready} von ${total}`,
    seeItem: (item: string) => `Ratgeber ansehen: ${item}`,
    optionalTitle: 'Optional',
    notesTitle: 'Notizen',
    notesPlaceholder: 'Ein Maß, ein geplanter Kauf, etwas zum Prüfen …',
    wishListTitle: 'Meine Amazon-Liste',
    save: 'Speichern',
    copied: 'Link kopiert',
    memory:
      'Deine Checkliste bleibt ein Jahr lang in einem Cookie deines Browsers, ohne Konto. Deine Notizen sind nicht im Link enthalten.',
    reset: 'Zurücksetzen',
    resetQuestion: 'Deine Häkchen und deine Notizen löschen?',
    resetCancel: 'Abbrechen',
    received: 'Dieser Link enthält eine Checkliste, und du hast auf diesem Gerät schon eine.',
    receivedReplace: 'Die aus dem Link nehmen',
    receivedKeep: 'Meine behalten',
  },
  // DEC-321: the banner of the announcements under the header.
  announcements: {
    close: 'Hinweis schließen',
  },
  navigation: {
    label: 'Hauptnavigation',
    home: 'Praktische Ratgeber',
    guides: 'Praktische Ratgeber',
    layoutCheck: 'Meinen Ausbau prüfen',
    vehicles: 'Ausbaufähige Autos',
    travels: 'Fotos der Touren',
    chat: 'Meinen Ausbau planen',
    roadtrips: 'Roadtrips',
    gear: 'Meine Ausrüstungstests',
    about: 'Über mich',
    documents: 'Wissensdatenbank',
    account: 'Benutzerbereich',
    signedIn: 'Du bist angemeldet',
    openMenu: 'Das Menü von Mein Mini-Camper öffnen',
    darkMode: 'Dunkelmodus',
    closeMenu: 'Menü schließen',
    lightMode: 'Helles Design',
  },
  refusals: {
    READER_SIGN_IN_REQUIRED:
      'Du hast die heute kostenlosen Fragen aufgebraucht. Mit einem kostenlosen Konto hast du mehr.',
    READER_QUOTA_EXCEEDED:
      'Du hast alle deine Fragen für heute aufgebraucht. Komm morgen wieder, ab Mitternacht.',
    CONVERSATION_CEILING_REACHED:
      'Der Assistent hat heute viele Fragen beantwortet und ruht sich aus. Komm morgen wieder, ab Mitternacht.',
    CONVERSATION_MODEL_QUOTA_EXCEEDED:
      'Der Assistent ist gerade sehr gefragt. Versuch es in ein paar Minuten noch einmal.',
    CONVERSATION_MODEL_UNAVAILABLE:
      'Der Assistent konnte nicht antworten. Versuch es gleich noch einmal.',
    CONVERSATION_ANSWER_REFUSED:
      'Diese Antwort entspricht nicht den Nutzungsbedingungen der Website. Entschuldige die Unannehmlichkeit: Du kannst deine Frage anders formulieren.',
    VALIDATION_FAILED: 'Die Frage muss zwischen 2 und 2.000 Zeichen lang sein.',
    QUESTION_PERSONAL_DATA:
      'Deine Frage enthält personenbezogene Daten (E-Mail-Adresse, Telefonnummer, Anschrift, Name…). Entferne sie und stell die Frage dann erneut.',
    QUESTION_OFF_TOPIC:
      'Der Assistent beantwortet nur Fragen zum Reisen und Übernachten im ausgebauten Auto. Formuliere deine Frage rund um dein Auto.',
    other: 'Der Dienst antwortet gerade nicht. Versuch es gleich noch einmal.',
    signIn: 'Anmelden',
    signUp: 'Konto erstellen',
    articles: 'Die Ratgeber lesen',
  },
  assistant: {
    name: 'Léo',
  },
  home: {
    heading: 'Reise frei mit deinem Auto',
    definition: {
      start: 'Ein ',
      term: 'ausgebautes Auto',
      end: ', ein Mini-Camper, ist ein Alltagsauto, in das du legst, was du zum Schlafen und Reisen brauchst: eine Matratze, oft auf einer Sitzbrücke (eine Stütze, die die Lücke hinter den Vordersitzen füllt), und ein paar Taschen.',
      more: 'Ob Hochdachkombi (ein hohes Auto wie der Berlingo), Kombi, SUV oder Kleinwagen: Es bleibt dein Auto für jeden Tag und ist weder ein Van noch ein Wohnmobil.',
    },
    definitionLink: 'Ausgebaute Autos entdecken',
    author:
      'Ein Roadtrip bedeutet für mich Freiheit, neue Nähe zur Natur und die Freude, mir Zeit zu lassen. Hier erzähle ich von meinen Touren, von der Ausrüstung, die ich mitnehme, und von dem, was ich unterwegs lerne.',
    authorLink: 'Mein Weg und meine Art zu reisen',
    kits: {
      title: 'Meine „No-kit“-Philosophie',
      intro:
        'Ich reise ohne Ausbauset und ohne Ausbaubox, aus Liebe zur Einfachheit und zum Minimalismus: Eine Matratze auf einer Sitzbrücke und ein paar Taschen genügen für einen ebenen Schlafplatz. In einem Auto hat ein Set aus dem Handel oft drei Nachteile:',
      drawbacks: [
        {
          name: 'Sein Gewicht',
          text: 'bei jedem vierten Set mehr als 50 kg, die bei jedem Einbau zu heben sind.',
        },
        { name: 'Sein Preis', text: 'mehr als 1.000 € bei jedem zweiten Set.' },
        {
          name: 'Seine Gefahr',
          text: 'Manche Sets lassen sich nicht zusammenklappen, obwohl sie während der Fahrt sicher im Kofferraum verstaut sein sollten.',
        },
      ],
      choice:
        'Ohne Ausbauset zu reisen ist die Wahl, die ich auf dieser Website zuerst empfehle: Sie macht den Roadtrip diskret und viel einfacher.',
      link: 'Ausbauboxen abwägen',
    },
    sections: {
      title: 'Beginne das Abenteuer!',
      sheetsTitle: (count: number) => `${count} praktische Ratgeber, ohne Ausbauset`,
      gearTitle: 'Meine Ausrüstungstests',
      documentsTitle: 'Meine Wissensdatenbank',
      vehiclesTitle: (count: number) => `${count} ausbaufähige Autos`,
      roadtripsTitle: (count: number) => `${count} Fotoalben der Touren`,
      sheets: 'Schlafen, kochen, Licht haben, losfahren, in der Reihenfolge des Wegs.',
      vehicles: 'Die Länge des Betts und die Maße, Modell für Modell.',
      layoutCheck: 'Ein paar Fragen, und was zu verbessern ist.',
      roadtrips: 'Meine Roadtrips in Bildern.',
      gear: 'Was ich wirklich mitnehme.',
      documents: 'Lektionen und Erfahrungsberichte von Reisenden.',
    },
  },
  articles: {
    metaTitle: 'Praktische Ratgeber zum Autoausbau',
    heading: (count: number) => `Die ${count} unverzichtbaren Ratgeber für den Autoausbau`,
    description:
      'Alle Ratgeber von Mein Mini-Camper, aus echter Erfahrung: Freistehen, Schlafen, Kochen, Energie und Organisation, um im Auto zu schlafen und zu reisen.',
    intro: (count: number) =>
      `Bau dein Auto aus, in ${count} Ratgebern, um ruhig darin zu schlafen, zu kochen, Licht zu haben und auf Roadtrip durch Frankreich zu gehen, ohne Ausbaubox.`,
    stages: 'Etappen des Wegs',
    all: 'Alle',
    empty: 'Noch keine Artikel.',
    pagination: 'Seitennavigation',
    previous: 'Vorherige Seite',
    next: 'Nächste Seite',
    page: (page: number) => `Seite ${page}`,
    stageTitle: (name: string) => `Auto ausbauen: ${name} | Mein Mini-Camper`,
    stageDescription: (name: string) =>
      `Die Etappe „${name}“ des Wegs von Mein Mini-Camper: die Ratgeber, um im ausgebauten Auto zu schlafen und zu reisen, ohne etwas zu bohren.`,
    stageHeading: (name: string) => `Auto ausbauen: ${name}`,
    stageIntro: (name: string, count: number) =>
      `${count} praktische${count > 1 ? '' : 'r'} Ratgeber für die Etappe „${name}“: im ausgebauten Auto schlafen und reisen, ohne etwas zu bohren.`,
  },
  vehicles: {
    title: 'Autos, die sich zum Schlafen ausbauen lassen, Modell für Modell',
    metaTitle: 'Ausgebautes Auto zum Schlafen: Welches Modell wählen?',
    description:
      'Liegelänge, Breite zwischen den Radkästen, Innenhöhe und Matratze für jedes Modell: Dacia, Renault, Citroën, Peugeot, Volkswagen, Tesla…',
    intro: (count: number) =>
      `${count} Modelle nach Marken geordnet, jedes mit seiner Liegelänge, seinen Innenmaßen und einem Ausbau, ohne etwas zu bohren.`,
    empty: 'Noch keine Fahrzeugratgeber.',
    back: 'Zurück zu den Autos',
    brands: 'Marken',
    allBrands: 'Alle',
    otherModels: 'Weitere Modelle',
    bedLength: (meters: string) => `Liegefläche ${meters} m`,
    bedRange: (shortest: string, longest: string) => `Liegefläche ${shortest} bis ${longest} m`,
    seats: (count: number) => `${count} ${count === 1 ? 'Sitzplatz' : 'Sitzplätze'}`,
  },
  /** DEC-373: the table and the drawing of the sizes of a vehicle sheet. */
  vehicleSizes: {
    title: (name: string) => `Bettmaße, ${name}`,
    size: 'Maß',
    measure: 'Messwert',
    setups: {
      banquette: 'Rückbank umgeklappt',
      pont: 'Rückbank umgeklappt, mit Sitzbrücke',
      'place-avant': 'Beifahrersitz abgesenkt, für eine Person',
      'sieges-retires': 'Sitze ausgebaut',
      kit: 'Bausatz des Herstellers',
    },
    range: (from: string, to: string) => `${from} bis ${to}`,
    sizes: {
      bedLength: 'Länge des Betts',
      bedLengthFront: 'Länge mit dem Beifahrersitz',
      footWidth: 'Breite am Fußende, zwischen den Radkästen',
      headWidth: 'Breite am Kopfende',
      headroom: 'Höhe über dem Bett',
    },
    caution: 'Bett auf einem Brett, bei einem Aufprall ein Geschoss: nicht nachmachen',
    layouts: {
      title: 'Mögliche Konfigurationen',
      none: 'Für dieses Fahrzeug wurde noch keine Konfiguration geprüft.',
      names: {
        'deux-places-arriere': 'Zwei Personen hinten',
        'une-place-arriere': 'Eine Person hinten',
        'une-place-passager': 'Eine Person, über die ganze Länge',
        'plancher-fourgonnette': 'Nackter Boden eines Kastenwagens',
      },
      kitName: (name: string, maker: string) =>
        `Zwei Personen hinten mit dem Bausatz ${name} von ${maker}`,
      homemadeName: (maker: string) =>
        `Zwei Personen hinten mit der selbst gebauten Box von ${maker}`,
      variantNames: {
        pack: 'Zwei Personen hinten mit Bausatz',
        'sieges-retires': 'Zwei Personen hinten, Sitze ausgebaut',
      },
      texts: {
        'deux-places-arriere':
          'Die ganze Rückbank ist umgeklappt; die Matratze reicht von den Rückenlehnen vorn bis zur Heckklappe, über eine Sitzbrücke.',
        'une-place-arriere':
          'Der größere Teil der Rückbank ist umgeklappt; der andere bleibt aufgestellt.',
        'une-place-passager':
          'Der Beifahrersitz ist umgelegt; die Matratze reicht vom Armaturenbrett bis zur Heckklappe.',
        'plancher-fourgonnette': 'Die Matratze liegt auf dem Ladeboden hinter den Vordersitzen.',
        pack: 'Das Bett klappt aus einer Box im Kofferraum: Es liegt höher, also näher am Dach.',
        caisson:
          'Das Bett ruht auf einer Box, die vor der Fahrt bei hochgeklappter Rückbank in den Kofferraum geklappt wird.',
        'sieges-retires': 'Die Matratze liegt auf dem Boden, anstelle der ausgebauten Rücksitze.',
      },
      /** DEC-422: what each kind of bed is good for, the same on every car. */
      advantages: {
        onePerson: ['Du kannst die Rückbank nutzen, um hinten zu sitzen'],
        twoPeople: [
          'Du schläfst zu zweit oder hast ein großes Bett für dich allein',
          'Allein verstaust du all deine Sachen auf einer Seite neben dem Bett',
        ],
        kit: ['Eine fertige Lösung', 'Komfort und Stauraum'],
        homemade: ['Ein Bett nach deinen Maßen, zum Selberbauen'],
      },
      budget: (amount: string) => `Budget: etwa ${amount}`,
      budgetCovers: {
        'pont-1': 'Eine Sitzbrücke und eine Matratze',
        'pont-2': 'Eine Sitzbrücke und zwei Einzelmatratzen',
        'matelas-1': 'Eine Einzelmatratze',
        'matelas-2': 'Zwei Einzelmatratzen',
        kit: 'Der Bausatz mit seiner Matratze',
        'kit-maison': 'Das Holz, die Beschläge und die Matratze',
      },
      /** DEC-429: the beds that were studied and set aside. */
      discouraged: {
        title: 'Nicht empfohlene Konfigurationen',
        rear: 'Hinten, für eine oder zwei Personen',
        open: 'Warum?',
        ceiling: {
          short: (size: string) => `Dach zu niedrig: ${size} über der Matratze`,
          why: (size: string, least: string) =>
            `Zwischen Matratze und Dachhimmel braucht es mindestens ${least}, um sich umzudrehen und einzurichten. Hier bleiben mit einer dünnen Matratze von 5 cm ${size}.`,
        },
        seat: {
          short: (weight: string) => `Beifahrersitz bis ${weight} belastbar`,
          why: (weight: string) =>
            `Laut Betriebsanleitung trägt die nach vorn geklappte Lehne des Beifahrersitzes höchstens ${weight}: weniger als das Gewicht eines Erwachsenen. Wer sich darauf legt, kann das Auto beschädigen.`,
        },
        length: {
          short: (size: string) => `Bett zu kurz: ${size}`,
          why: (size: string, least: string) =>
            `Zum Liegen braucht es mindestens ${least}, selbst mit angezogenen Beinen. Hier misst das Bett ${size}.`,
        },
        /** DEC-445: a mattress for one on a bench that only folds whole. */
        bench: {
          short: 'Rückbank aus einem Stück',
          why: 'Die Rückbank lässt sich nur im Ganzen umklappen. Eine Matratze für eine Person bedeckt nur einen Teil davon: Der ungeschützte Rest kann unter dem Gewicht deiner Sachen Schaden nehmen.',
        },
        seeOthers: 'Die weiter oben gezeigten Konfigurationen passen besser.',
        noOther:
          'Wir empfehlen in diesem Auto kein Bett. Leg dich hinein und mach dir selbst ein Bild.',
      },
      weight: (kilograms: number) => `${kilograms} kg`,
      atMost: (kilograms: number) => `höchstens ${kilograms} kg`,
      tallest: (size: string) => `Max. Körpergröße: ${size}`,
      anySize: 'Jede Körpergröße',
      about: size => `etwa ${size}`,
      estimated: 'Schätzung, in deinem Auto nachzumessen',
      idea: {
        label: 'Eine Idee zum Ausprobieren',
        two: 'Zwei Personen hinten, zum Selberbauen',
        one: 'Eine Person, über die ganze Länge, zum Selberbauen',
        text: 'Ein mehrteiliges Kit nach deinen Maßen, das vor der Weiterfahrt vollständig im Kofferraum verstaut wird, bei hochgeklappter Rückbank.',
      },
      allViews: 'Die Ansichten des Bettes',
      criteria: {
        length: 'Länge der Matratze',
        headWidth: 'Breite der Matratze an den Schultern',
        footWidth: 'Breite der Matratze an den Füßen',
        width: 'Breite der Matratze',
        headroom: 'Höhe über dem Bett',
        bench: 'Rückbank',
        seat: 'Beifahrersitz',
        bootDepth: 'Kofferraumtiefe, Rückbank aufgestellt',
      },
      notes: { monobloc: 'aus einem Stück', option: 'geteilt, als Option' },
      sizesTitle: 'Maße',
      warnings: {
        driver:
          'Der Fahrersitz muss immer frei bleiben. Ist er nach vorn geschoben oder geneigt, muss er sich in wenigen Sekunden wieder in die Fahrposition bringen lassen, ohne vom Ausbau blockiert zu werden.',
        stowing: 'Jedes Kit muss im Kofferraum verstaut und gesichert sein, bevor du weiterfährst.',
        sizes:
          'Die Maße können je nach Ausstattung abweichen oder Fehler enthalten. Prüfe vor dem Kauf immer die Maße des Autos.',
      },
      only: (names: string) => `nur ${names}`,
      atLeast: (size: string) => `nötig sind ${size}`,
      criterion: (name: string, text: string) => `${name}: ${text}`,
      split: 'geteilt',
      flat: 'lässt sich flach legen',
      open: 'Matratzenmaße ansehen',
      close: 'Schließen',
      views: {
        volume: 'Räumlich',
        top: 'Von oben',
        side: 'Von der Seite',
      },
      words: {
        front: 'vorn',
        tailgate: 'Heckklappe',
        bridge: 'Sitzbrücke',
        box: 'Box',
        length: 'Länge der Matratze',
        width: 'Breite',
        height: 'Höhe',
      },
    },
    sourcesLabel: (count: number) => (count === 1 ? 'Quelle: ' : 'Quellen: '),
    /** DEC-446: over the link toward « Vérifier mon aménagement ». */
    checkText:
      'Ist dein Auto schon ausgebaut? Ein paar Fragen genügen, um zu sehen, was zu verbessern ist.',
    measureTitle: 'Miss dein Auto in 2 Minuten aus',
    measureIntro:
      'Zwei Autos desselben Modells können sich unterscheiden. Bevor du eine Matratze kaufst:',
    measureSteps: [
      'Klapp die Rückbank um und leg dich bei geschlossener Heckklappe hinein: Das ist der beste Test.',
      'Länge: von der geschlossenen Heckklappe bis zur Rückseite der ganz nach vorn geschobenen Vordersitze.',
      'Länge auf der Beifahrerseite: von der geschlossenen Heckklappe bis zum Armaturenbrett, bei umgelegtem Beifahrersitz.',
      'Breite: zwischen den Radkästen, an der schmalsten Stelle.',
      'Höhe: von der umgeklappten Lehne bis zum Dach, abzüglich der Matratzendicke.',
    ],
  },
  article: {
    updated: (date: string) => `Aktualisiert am ${date}`,
    summary: 'Kurz gesagt',
    signedBy: (author: string) => `— ${author}`,
    testimonySource: 'Quelle',
    caution: (subject: string) => `⚠ Nicht nachmachen: ${subject}`,
    moreTestimonies: 'Mehr Erfahrungsberichte',
    enlarge: 'Foto vergrößern',
    playVideo: (title: string) => `Video abspielen: ${title}`,
    // VIDEO-06, DEC-359: under a video not to reproduce, toward the sheet of its risk.
    videoUpcoming: (publishedAt: string) =>
      `Video online am ${new Intl.DateTimeFormat('de-DE', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(publishedAt))} UTC`,
    videoCaution: (subject: string) =>
      `⚠ Nicht nachmachen: Der Ratgeber zu ${subject} erklärt, warum`,
    gear: 'Sets zum Ausrüsten',
    nextSheetTitle: 'Weiter zum nächsten Ratgeber',
    seeOuting: 'Zum Ausflug',
    nextTitle: 'Weiterlesen',
    back: 'Zurück zu den Ratgebern',
    // DEC-253: the signature under the date of a sheet, beside the photo of the author: « Cédric, concepteur de… ».
    signature: 'Gestalter ausgebauter Autos',
  },
  conversation: {
    title: 'Für dein Projekt',
    label: 'Deine Nachricht',
    askChip: (question: string) => `Léo fragen: ${question}`,
    retrying: 'Léo ist sehr gefragt: neuer Versuch…',
    send: 'Senden',
    over: 'Dieses Gespräch hat seine maximale Zahl an Nachrichten erreicht.',
    restart: 'Neues Gespräch',
  },
  leo: {
    launch: 'Léo fragen',
    title: 'Léo, KI-Assistent',
    hello: 'Hallo, ich bin Léo, die KI von Ma Voiture Aménagée.',
    question: 'Was ist deine Frage?',
    close: 'Gespräch schließen',
  },
  chatPage: {
    title: 'Meinen Ausbau planen',
    description:
      'Stell Léo, der KI von Mein Mini-Camper, deine Frage: schlafen, kochen, Licht und auf Roadtrip gehen im ausgebauten Auto.',
    opener:
      'Stell deine Frage zum Ausbau deines Autos: schlafen, kochen, Licht, waschen oder auf Roadtrip gehen. Die Antworten stützen sich auf die Ratgeber und Erfahrungsberichte der Website, und manchmal wird nach einem Detail gefragt, damit der Rat zu deiner Reise passt. Was ist deine Frage?',
    openerReply: 'Wie schlafe ich im Auto?',
  },
  chat: {
    send: 'Die KI fragen',
    steps: [
      'Suche in der Wissensdatenbank …',
      'Auswahl der Quellen …',
      'Antwort wird geschrieben …',
    ],
    headerPlaceholder: 'Léo fragen…',
    searchPlaceholder: 'Suchen',
    close: 'Schließen',
  },
  safety: {
    title: (count: number) => `Sicherheit (${count})`,
    plain: 'Sicherheit',
    more: 'mehr erfahren',
  },
  answerDetails: {
    sources: (count: number) => `Quellen (${count})`,
    close: 'Schließen',
    readMore: (count: number) => `Weiterlesen (${count})`,
    testimonies: 'Erfahrungsberichte',
    source: 'Quelle',
    raw: 'Rohdaten',
    rawLoading: 'Wissensdatenbank wird gelesen…',
    rawRefused: 'Die Rohdaten sind dem angemeldeten Administrator vorbehalten.',
    rawQuestion: 'Frage',
    anchors: 'Anker',
    edges: 'Durchlaufene Beziehungen',
    chapters: 'Neu sortierte Kapitel',
    communities: 'Communities',
    copy: 'JSON kopieren',
    copied: 'JSON kopiert',
    json: 'Vollständiges JSON',
    sourcesTitle: 'Quellen',
  },
  answerActions: {
    copy: 'Kopieren',
    copied: 'Kopiert',
    share: 'Teilen',
  },
  answerNotice: {
    notice: (size: string | null) =>
      `Antwort von Léo, einer KI, die auf den Ausbau von Autos trainiert und spezialisiert ist${size ? ` (${size})` : ''}. Maßgeblich sind die amtlichen Texte, deine Versicherung und die Betriebsanleitung des Herstellers.`,
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} Konzepte, ${testimonies} Erfahrungsberichte und ${relations} Beziehungen`,
    reply: (reply: string) => `„${reply}“ antworten`,
  },
  stickyField: {
    send: 'Senden',
    thinking: 'Léo bereitet die Antwort vor…',
    assistant: 'Léo, KI',
    specialty: 'spezialisiert auf den Ausbau von Autos',
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} Konzepte · ${testimonies} Erfahrungsberichte · ${relations} Beziehungen`,
  },
  /** METH-01 to METH-04, DEC-375: « Sources et méthode », how each page is made. */
  method: {
    sentence: (page: MethodPageKind, counts: MethodCounts) =>
      methodSentence(
        'de-DE',
        {
          sheet: 'Dieser Ratgeber stützt sich',
          lesson: 'Diese Lektion stützt sich',
          page: 'Diese Seite stützt sich',
        }[page],
        [
          counted(
            counts.notions,
            'auf ein Konzept aus Cédrics Wissensdatenbank',
            n => `auf ${n} Konzepte aus Cédrics Wissensdatenbank`,
          ),
          counted(
            counts.experiences,
            'auf eine seiner eigenen Erfahrungen',
            n => `auf ${n} seiner eigenen Erfahrungen`,
          ),
          counted(
            counts.testimonies,
            'auf einen Bericht von Reisenden',
            n => `auf ${n} Berichte von Reisenden`,
          ),
          counted(
            counts.measures,
            'auf eine Messung, die er selbst vorgenommen hat',
            n => `auf ${n} Messungen, die er selbst vorgenommen hat`,
          ),
        ],
        counted(counts.sources, 'belegt durch eine Quelle', n => `belegt durch ${n} Quellen`),
      ),
    written: 'Der Text wird mit KI geschrieben, nur auf Grundlage dieser Wissensdatenbank',
    link: 'wie die Website entsteht',
    reviewedBy: 'Französische Fassung geprüft von',
    reviewedOn: (date: string) => `am ${date}`,
    panel: 'Verwendete Methode',
    // METH-03: over the list of the notions of the panel.
    panelIntro: (count: number) =>
      `Diese Seite beruht auf ${count > 1 ? `${count} Konzepten` : 'einem Konzept'} aus der Wissensdatenbank des Autors:`,
    allNotions: (count: number) => `Alle ${count} Konzepte ansehen`,
    askNotion: (name: string) => `Was weiß die Wissensdatenbank über „${name}“?`,
  },
  articleNotice: {
    title: 'Von einem Enthusiasten geschrieben',
    text: 'Die genannten Vorschriften gelten in Frankreich. Maßgeblich sind die amtlichen Texte, die Versicherung und die Betriebsanleitung des Herstellers, und jeder bleibt für seine Entscheidungen selbst verantwortlich.',
    translated: 'Aus dem Französischen übersetzt, kann Fehler enthalten.',
  },
  // SEO-10, DEC-376: the words of the Markdown version of a page.
  markdown: {
    address: 'Seite: ',
    reviewed: (author: string, date: string) => `Geprüft von ${author} am ${date}`,
    author: (author: string) => `Autor: ${author}, Entwickler ausgebauter Autos`,
    scope:
      'Rahmen: Pkw und Hochdachkombis in Frankreich (Festland); ein nur eingelegter Ausbau, nichts wird im Auto befestigt („No-kit“)',
    // DEC-390: the rules of the safety sign and the philosophy of the site, the same in every file.
    safetyIntro: 'Diese Regeln gelten für alle Seiten der Website, unabhängig vom Thema.',
    safetyReasons: {
      windows:
        'etwa 1,5 cm sind das Minimum, auch bei Regen oder starker Kälte; bei geschlossenen Fenstern erneuert sich die Luft nicht mehr, CO2 und Feuchtigkeit sammeln sich an.',
      engine:
        'bei laufendem Motor zu schlafen kann zu einer tödlichen Kohlenmonoxidvergiftung führen, vor allem wenn Schnee den Auspuff verstopft.',
      fire: 'im Auto drohen durch einen Kocher oder eine Flamme Brand und Vergiftung durch Kohlenmonoxid, ein unsichtbares, geruchloses Gas; der Kocher wird nur draußen angezündet.',
      heater:
        'eine Heizung mit Gas, Petroleum oder Flamme im Innenraum setzt dasselbe Gas frei; ein Winterschlafsack und eine Wärmflasche halten ohne dieses Risiko warm.',
      wood: 'im Stand darf ein Brett das Bett tragen; vor der Fahrt kommt es rutschfest in den Kofferraum, mit aufgestellter Rücksitzlehne. Bleibt es im Innenraum, gibt es bei einem Aufprall nicht nach und wird zum Geschoss, selbst wenn es gut befestigt ist; eine halbstarre Sitzbrücke und weiche Taschen ersetzen es.',
    },
    safetySources: 'Einige Quellen (auf Französisch, Englisch und Deutsch):',
    philosophyTitle: 'Die Philosophie der Website: „No-kit“',
    philosophyIntro:
      'Ma Voiture Aménagée hilft dir, in deinem Alltagsauto (Kleinwagen, Kombi, SUV, Hochdachkombi) zu schlafen und zu reisen, in Frankreich (Festland). Die Ratschläge sind in diesem Rahmen zu lesen.',
    philosophy: [
      'Nichts wird befestigt: keine Schrauben, keine Bohrungen, kein Kleber; der Ausbau wird nur eingelegt, und das Auto ist in weniger als 15 Minuten leer und wieder im Werkszustand.',
      'Fahrbereit: Vor der Abfahrt wird das Bett weggeräumt, und Matratze, Sitzbrücke und Taschen werden verkeilt oder festgezurrt.',
      'Eine Grauzone wird vermieden: In Frankreich verlangt ein wesentlicher Umbau des Fahrzeugs eine neue Zulassungsprüfung (französische Straßenverkehrsordnung, Artikel R321-16: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006841763); ein nur eingelegter Ausbau ohne jede Befestigung geht ihr aus dem Weg, und die Versicherung bestätigt, was sie abdeckt.',
      'Wenig Ausrüstung: Matratze, Sitzbrücke, Verdunkelungen und weiche Taschen reichen für den Anfang.',
      'Erfahrung und Quellen: die Roadtrips des Autors, Erfahrungsberichte mit Namen ihrer Verfasser und belegte Maße; die Website inspiriert, und jeder entscheidet frei.',
    ],
    product: 'Produkt: ',
    photo: 'Foto: ',
    panorama: '360-Grad-Foto: ',
    context: 'Kontext aus der Wissensdatenbank',
    contextIntro: 'Was die Wissensdatenbank der Website außerdem zu diesem Thema weiß.',
    lexicon: 'Glossar',
    further: 'Weiterlesen',
    previous: 'Vorherige Seite: ',
    next: 'Nächste Seite: ',
    questions: 'Fragen an Léo, den Assistenten der Website: ',
    languages: 'In anderen Sprachen: ',
    label: (text: string) => `${text}: `,
  },
  legalNotice: {
    title: 'Rechtliche Informationen ohne Gewähr',
    text: 'Sie gelten in Frankreich und können ungenau oder veraltet sein; maßgeblich sind der amtliche Text, die Gemeinde, die Versicherung oder die Betriebsanleitung des Herstellers, und diese Website, von einer Privatperson geschrieben, ist keine Rechtsquelle.',
  },
  documents: {
    title: 'Wissensdatenbank',
    metaTitle: 'Wissensdatenbank zum ausgebauten Auto',
    description:
      'Die Begriffe rund um das ausgebaute Auto, einer pro Seite, mit Erfahrungsberichten von Reisenden. Jedes Dokument führt zu seinem praktischen Ratgeber.',
    pageTitle: (page: number) => `Wissensdatenbank, Seite ${page}`,
    pageDescription: (page: number) =>
      `Seite ${page} der Wissensdatenbank zum ausgebauten Auto: die Begriffe, einer pro Seite, mit Erfahrungsberichten von Reisenden.`,
    searchLabel: 'In der Wissensdatenbank suchen',
    searchPlaceholder: 'Ein Begriff, eine Ausrüstung, ein Ort…',
    searchButton: 'Suchen',
    resultsTitle: (query: string) => `Suche: „${query}“`,
    count: (count: number) =>
      count === 0 ? 'Kein Dokument passt.' : `${count} Ergebnis${count > 1 ? 'se' : ''}.`,
    noResult: 'Nichts in der Datenbank gefunden: Frag lieber Léo.',
    all: 'Die ganze Datenbank',
    empty: 'Die Wissensdatenbank kommt bald.',
    testimonies: (count: number) => `${count} Erfahrungsbericht${count > 1 ? 'e' : ''}`,
    sheet: 'Praktischer Ratgeber',
    testimoniesTitle: 'Erfahrungsberichte',
    related: 'Verwandte Begriffe',
    products: 'Die Ausrüstung',
    kindTitle: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const title = {
        lecon: 'Die Lektionen zum ausgebauten Auto',
        temoignages: 'Erfahrungsberichte von Reisenden im ausgebauten Auto',
        vecus: 'Das Erlebte des Autors im ausgebauten Auto',
        video: 'Die Videos zum ausgebauten Auto',
      }[kind];
      return page > 1 ? `${title}, Seite ${page}` : title;
    },
    kindDescription: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const description = {
        lecon:
          'Die Lektionen der Wissensdatenbank: jeder Begriff rund um das ausgebaute Auto erklärt, mit seinem praktischen Ratgeber.',
        temoignages:
          'Erfahrungsberichte von Reisenden im ausgebauten Auto, nach Thema geordnet: was sie tun, was sie unterscheidet, was sie empfehlen.',
        vecus:
          'Das Erlebte des Autors im ausgebauten Auto, nach Thema geordnet, so wie er es erzählt hat.',
        video:
          'Die Videos des Autors, seine Tests im ausgebauten Auto, jedes mit seinem Transkript.',
      }[kind];
      return page > 1 ? `Seite ${page}. ${description}` : description;
    },
    fiche: 'Vertieft den Ratgeber:',
    sheetTitle: 'Der ausführliche Ratgeber',
    themeLink: (name: string, count: number) => `${name} (${count})`,
    experiencesTitle: 'Das Erlebte des Autors',
    // VIDEO-04, DEC-359: the title of the transcript of the page of a video.
    transcriptTitle: 'Das Transkript des Videos',
    back: 'Zurück zu den Lektionen',
  },
  product: {
    see: (shop: string) => `Auf ${shop} ansehen`,
    partner: 'Partnerlink, kann eine Provision einbringen',
    // DEC-454: the gear that the author takes today, and the link to his road trips.
    current: 'Derzeit auf meinen Roadtrips im Einsatz',
    seeOutings: 'Meine Touren ansehen',
  },
  gear: {
    title: 'Meine Ausrüstungstests für den Roadtrip',
    metaTitle: 'Ausrüstung für das ausgebaute Auto',
    metaDescription:
      'Die Ausrüstung, mit der ich im Auto schlafe und reise, nach Bedarf sortiert: Schlafen, Vorhänge, Stauraum, Strom, heißes Wasser, Hygiene und Licht.',
    // SHOW-12, DEC-339: the page of the test of a product.
    testTitle: 'Der Test',
    testInProgress: 'Der Test dieses Produkts wird gerade geschrieben.',
    back: 'Zurück zu meinen Tests',
    productTitle: (name: string) => `${name}, der Test`,
    productDescription: (name: string) =>
      `Der Test von ${name}, Ausrüstung, die der Autor der Website auf Roadtrips mitnimmt.`,
  },
  account: {
    answersTitle: 'Meine Fragen',
    answerDate: (date: string) => `Gestellt am ${date}`,
    noAnswer: 'Noch keine Fragen.',
    signInTitle: 'Willkommen zurück',
    signUpTitle: 'Erstelle dein Konto',
    gain: (limit: number) =>
      `Mit einem kostenlosen Konto: ${limit} Fragen pro Tag an den Assistenten.`,
    gainUnknown: 'Mit einem kostenlosen Konto stellst du dem Assistenten mehr Fragen.',
    modes: 'Auswahl',
    signIn: 'Anmelden',
    signUp: 'Konto erstellen',
    google: 'Weiter mit Google',
    or: 'oder mit deiner E-Mail-Adresse',
    email: 'E-Mail-Adresse',
    password: 'Passwort',
    passwordHint: 'Mindestens 8 Zeichen.',
    forgotten: 'Passwort vergessen?',
    withoutAccount: 'Ohne Konto fortfahren',
    waiting: {
      google: 'Anmeldung mit Google…',
      password: 'Deine Adresse wird geprüft…',
      session: 'Deine Sitzung wird geöffnet…',
      done: 'Du bist angemeldet',
    },
    slow: 'Die Anmeldung dauert länger als erwartet.',
    retry: 'Erneut versuchen',
    cancel: 'Abbrechen',
    noGoogleAccount:
      'Die Anmeldung mit Google wurde nicht abgeschlossen: Es wurde kein Konto ausgewählt. Du kannst es erneut versuchen.',
    resetSent:
      'Falls für diese Adresse ein Konto existiert, wurde gerade eine E-Mail zum Festlegen eines neuen Passworts verschickt.',
    resetNeedsEmail: 'Gib zuerst deine E-Mail-Adresse ein.',
    verificationSent:
      'Eine Bestätigungs-E-Mail wurde gerade verschickt. Öffne den Link darin, um alle deine Fragen zu nutzen.',
    errors: {
      'auth/invalid-credential': 'Adresse oder Passwort falsch.',
      'auth/wrong-password': 'Adresse oder Passwort falsch.',
      'auth/user-not-found': 'Adresse oder Passwort falsch.',
      'auth/email-already-in-use': 'Für diese Adresse gibt es bereits ein Konto: Melde dich an.',
      'auth/weak-password': 'Wähle ein Passwort mit mindestens 8 Zeichen.',
      'auth/invalid-email': 'Diese E-Mail-Adresse ist ungültig.',
      'auth/too-many-requests': 'Zu viele Versuche. Versuch es in ein paar Minuten noch einmal.',
      'auth/network-request-failed': 'Die Verbindung ist fehlgeschlagen. Prüfe dein Netzwerk.',
      READER_EMAIL_DOMAIN_BLOCKED:
        'Wegwerf-E-Mail-Adressen werden nicht akzeptiert. Verwende deine übliche Adresse.',
      READER_SESSION_INVALID: 'Die Anmeldung ist abgelaufen. Fang noch einmal an.',
      other: 'Die Anmeldung ist fehlgeschlagen. Versuch es gleich noch einmal.',
    },
    title: 'Mein Konto',
    signedInAs: 'Angemeldet mit',
    verified: 'Adresse bestätigt',
    unverified:
      'Adresse noch nicht bestätigt: Öffne den Link in der Bestätigungs-E-Mail. Nicht erhalten? Melde dich ab und wieder an, dann wird eine neue E-Mail verschickt.',
    questionsLeft: (remaining: number, limit: number) =>
      `Fragen an den Assistenten heute: ${remaining} von ${limit}.`,
    signOut: 'Abmelden',
    deleteTitle: 'Mein Konto löschen',
    deleteText: (email: string) =>
      `Dein Konto ${email} wird gelöscht und seine Kennung aus deinen Fragen entfernt. Gib zur Bestätigung deine E-Mail-Adresse ein.`,
    deleteConfirm: 'Endgültig löschen',
    deleteMismatch: 'Die Adresse stimmt nicht mit der des Kontos überein.',
  },
  about: {
    title: 'Über mich',
    metaDescription:
      'Mein Mini-Camper ist ein persönlicher Blog: meine Art, im Auto zu reisen und zu schlafen, meine Entscheidungen und meine Roadtrip-Philosophie.',
    photoAlt: 'Cédric am Rand einer Klippe bei Sonnenuntergang',
    intro:
      'Ich heiße Cédric. Ich bin Softwareingenieur und fahre oft mit meinem ausgebauten Auto in den Süden Frankreichs, in die Berge, ans Meer oder aufs Land.',
    blogTitle: 'Ein persönlicher Blog',
    blogText:
      'Mein Mini-Camper ist ein persönlicher Blog. Ich erzähle darin, wie ich im Auto reise und schlafe, so wie ich es unterwegs erlebe. Was ich schreibe, ist allein meine Sicht: Es sind meine Erfahrungen, keine Regeln.',
    philosophyTitle: 'Meine Roadtrip-Philosophie',
    philosophyText:
      'Meine Roadtrip-Philosophie passt in wenige Worte: „No-kit“, Minimalismus, Diskretion und Respekt vor der Natur. Ich nehme wenig mit, ich befestige nichts im Auto, ich bleibe unauffällig, wo ich schlafe, und ich hinterlasse jeden Ort so, wie ich ihn vorgefunden habe.',
    choiceTitle: 'Meine Entscheidungen, keine Regeln.',
    choiceText:
      'Ich reise weder mit Dachzelt noch mit Ausbaubox: aus Einfachheit und Freude am Minimalismus, und für die Ruhe, mich nicht zu belasten. Das ist meine Entscheidung. Jeder reist, wie er möchte, und diese Lösungen sind vielleicht genau die richtigen für dich.',
    siteTitle: 'Was du hier findest',
    site: {
      practiceIntro: 'Was du hier findest:',
      practice: [
        'zwei Jahre Praxis im Ausbau von Autos und auf Roadtrips,',
        'Recherchen zu Wissenschaft, Recht und Erfahrungsberichten,',
        'Ausrüstungstests unter realen Bedingungen.',
      ],
      knowledge: (size: { concepts: string; testimonies: string } | null) =>
        `Mit dieser Arbeit habe ich eine Wissensdatenbank mit ${size ? `mehr als ${size.concepts} Konzepten und ${size.testimonies} Erfahrungsberichten` : 'mehreren hundert Konzepten und Erfahrungsberichten'} rund um den Ausbau von Autos aufgebaut.`,
      aiIntro: 'Ich nutze künstliche Intelligenz auf dieser Website, um:',
      ai: [
        'all dieses Wissen in einer Graphdatenbank zu strukturieren (einer Datenbank, die die Konzepte miteinander verknüpft),',
        'das Wissen in Form von Webseiten aufzubereiten, übersetzt in 7 Sprachen,',
        'erweiterte Suchen über ein RAG durchzuführen (Retrieval-Augmented Generation: KI-Modelle für die erweiterte Suche),',
        'dir einen Assistenten anzubieten, Léo, der sich auf dieses RAG stützt, um deine Fragen zu beantworten (seine Antworten sprechen nicht in meinem Namen).',
      ],
      review:
        'Ich prüfe die Seiten eine nach der anderen, auf Französisch: Eine geprüfte Seite sagt es, mit dem Datum der Prüfung.',
    },
    contactTitle: 'Kontakt',
    contactText:
      'Eine Frage, eine Anmerkung, einen Fehler entdeckt? Schreib mir über das Formular.',
    followText: 'Um meine Ausflüge und die Neuigkeiten der Website zu verfolgen:',
  },
  footer: {
    linksLabel: 'Informationen zur Website',
    followTitle: 'Folge mir',
    followLabel: 'Ma Voiture Aménagée folgen',
    photoTerms: 'Bedingungen für Fotos',
    legal: 'Impressum',
    privacy: 'Datenschutz',
    cookies: 'Cookies verwalten',
    copyright: (year: number) => `© ${year} Ma Voiture Aménagée`,
    amazonDisclosure: 'Als Amazon-Partner verdiene ich an qualifizierten Verkäufen.',
    inFrench: ' (auf Französisch)',
  },
  privacy: {
    page: {
      title: 'Datenschutz',
      description: 'Was Mein Mini-Camper speichert, warum und wie lange.',
      updated: 'Zuletzt aktualisiert: 2. Januar 2027',
      body: `
## In Kürze

Die Website lässt sich ohne Konto lesen, zeigt keine Werbung und lädt Google Analytics nur mit deiner Einwilligung. Sie misst ihre Besucherzahlen selbst, anonym, in dem Rahmen, den die CNIL von der Einwilligung befreit; du kannst sie unten auf dieser Seite ablehnen. Sie zählt ihre Besuche außerdem mit PostHog: anonym und ohne Cookies, und nur mit deiner Einwilligung im Detail (siehe „Die Besuchsstatistiken“). Verantwortlicher für die Verarbeitung ist der Herausgeber der Website.

## Fragen an den Assistenten und Suchen

Wenn du dem Assistenten eine Frage stellst oder eine Suche durchführst, speichert die Website den Text der Frage und die gefundenen Artikel 12 Monate lang. Sie dienen dazu, die Fragen des Tages zu zählen, den Verlauf deiner Fragen aufzubewahren, die Qualität des Dienstes zu verfolgen, bei einem Problem eine Prüfung durchzuführen und die fehlenden Artikel zu schreiben. Deine IP-Adresse wird nie gespeichert: Ohne Konto ist die Frage mit einem täglich erneuerten Fingerabdruck deiner Adresse verknüpft, aus dem sie sich nicht wiederherstellen lässt.

Jede Antwort wird ebenfalls 12 Monate lang gespeichert, zusammen mit der Frage, so wie sie formuliert wurde, für deinen Verlauf, die Qualität des Dienstes und Prüfungen. Sie wird nie veröffentlicht und nie als Quelle der Website wiederverwendet. Dein Bereich listet die Fragen auf, die du angemeldet gestellt hast.

Die Antworten werden von Gemini, dem KI-Modell von Google, auf Vertex AI in der Europäischen Union verfasst. Deine Frage wird ihm mit Auszügen aus den Artikeln übermittelt, ohne die Kennung deines Kontos; Google verwendet sie nicht, um seine Modelle zu trainieren. Schreib keine personenbezogenen Daten in deine Fragen.

Diese Verarbeitung beruht auf dem berechtigten Interesse des Herausgebers, die Fragen der Besucher zu beantworten und den Dienst vor Missbrauch zu schützen.

## Die Nachrichten an den Autor

Wenn du über die Seite „Kontakt“ schreibst, speichert die Website den Betreff, deine Nachricht, deine E-Mail-Adresse, deinen Namen, falls du ihn angibst, und die Sprache der Seite 12 Monate lang und löscht sie dann. Sie dienen nur dazu, dir zu antworten, mit deiner Einwilligung, die du jederzeit widerrufen kannst, indem du auf demselben Weg schreibst. Sie werden nie für Werbung genutzt, nie an Dritte weitergegeben und nie an den Assistenten übergeben.

## Die Konten

Mit einem kostenlosen Konto kannst du mehr Fragen pro Tag stellen. Es wird von Firebase Authentication verwaltet, einem Dienst von Google, der deine E-Mail-Adresse, dein Passwort in einer Form, aus der es sich nicht wiederherstellen lässt, oder die Verknüpfung mit deinem Google-Konto sowie die Daten der Erstellung und der Anmeldung speichert. Nur auf der Anmeldeseite bietet dir ein Skript von Google (Google Identity Services) an, mit dem Google-Konto deines Browsers fortzufahren; Google erhält dann die Adresse deines Geräts, wie bei jeder Seite, die es ausliefert.

Sobald du angemeldet bist, setzt die Website ein Sitzungscookie, \`__session\`, für höchstens 14 Tage; „Abmelden“ löscht es. „Mein Konto löschen“ auf der Seite deines Kontos löscht dein Konto und den Text deiner Antworten, entfernt seine Kennung aus deinen Fragen und Bewertungen und löscht deine Kommentare.

## Die Bewertungen

Bewertungen und Kommentare gibt es seit Dezember 2026 nicht mehr. Bereits abgegebene werden 12 Monate nach ihrem Datum gelöscht oder verlieren deine Kennung und ihren Kommentar, sobald du dein Konto löschst. Sie wurden nie auf der Website veröffentlicht.

## Die Wahl des Erscheinungsbilds

Das Cookie \`theme\` speichert den hellen oder dunklen Modus, den du gewählt hast, ein Jahr lang. Es dient nur dazu. Das Cookie \`language\` speichert ein Jahr lang die Sprache, die du in der Sprachauswahl gewählt hast; es dient nur dazu, die Startseite in dieser Sprache zu öffnen. Das Cookie \`annonces-fermees\` speichert die Hinweise im Banner oben auf den Seiten, die du schon gesehen hast, bis zum Ende jedes Hinweises; es dient nur dazu, sie dir nicht mehr zu zeigen. Das Cookie \`ma-liste\` speichert ein Jahr lang, was du in „Meine Checkliste“ abgehakt und ausgewählt hast, und die Notizen, die du dort geschrieben hast; es dient nur dazu, dir deine Liste beim nächsten Besuch wieder zu zeigen, die Website behält keine Kopie davon, und „Zurücksetzen“ über der Liste löscht es.

Deine Antworten in [Meinen Ausbau prüfen](/de/ausbau-pruefen) und ihr Datum bleiben in deinem Browser (\`mva.layout-check\`): Sie dienen nur dazu, dir dein Ergebnis wieder zu zeigen, die Website erhält sie nie, und „Neu beginnen“ unten auf der Seite löscht sie.

## Die Tracker der Website

Die Website setzt nur einwilligungsfreie Tracker, jeden für einen einzigen Zweck:

- **Anmeldung:** das Cookie \`__session\`, nur gesetzt, wenn du dich anmeldest (siehe „Die Konten“).
- **Sicherheit:** die Begrenzung der Anzahl von Fragen und Messungen pro Adresse sowie die technischen Protokolle des Servers, 6 bis 12 Monate lang aufbewahrt.
- **Einstellungen:** die Cookies \`theme\`, \`language\`, \`annonces-fermees\` und \`ma-liste\` und deine Wahl zur Messung (\`mva.measure\`), deine Antworten (\`mva.layout-check\`) sowie zwei Markierungen ohne Datum und ohne Kennung (\`mva.session\`, \`mva.revisit\`), die festhalten, ob du schon einmal hier warst, damit dein Browser die Installation der Website erst ab dem zweiten Besuch anbietet.
- **Reichweitenmessung:** die Kennungen \`mva.visitor\` und \`mva.visit\` (siehe „Die Reichweitenmessung“).

Nur mit deiner Einwilligung die Cookies und der Speicher von PostHog sowie die Cookies von Google Analytics (\`_ga\`, \`_ga_<Kennung>\`) für die Besuchsstatistiken (siehe „Die Besuchsstatistiken“). Ohne deine Einwilligung speichert PostHog in deinem Browser nur diese Wahl. Deine Wahl wird 6 Monate lang in deinem Browser gespeichert (\`mva.consent\`) und dann erneut abgefragt; über den Link „Cookies verwalten“ unten auf dieser Seite kannst du sie jederzeit ändern.

## Die Anwendung für ChatGPT

Die Anwendung Ma Voiture Aménagée in ChatGPT hat ihre eigenen Bedingungen und ihre eigene Datenschutzerklärung: [Die Anwendung Ma Voiture Aménagée in ChatGPT](/application-chatgpt).

## Deine Rechte

Du kannst Auskunft über deine Daten, ihre Berichtigung oder ihre Löschung verlangen, indem du über die [Kontaktseite](/de/kontakt) schreibst, und eine Beschwerde bei der CNIL einreichen (https://www.cnil.fr).

## Die Reichweitenmessung

Die Website zählt ihre Besuche selbst, aus einem einzigen Grund: um zu wissen, welche Seiten gelesen werden und wie weit, um sie zu verbessern. Diese Zahlen dienen nie der Werbung, werden nie an Dritte weitergegeben oder mit einer anderen Quelle verknüpft und bilden kein Profil: Sie werden nur als Summen gelesen.

Für jede aufgerufene Seite sendet dein Browser an die Website: die Adresse der Seite, die vorherige Seite des Besuchs, die Domain der Website, von der du kommst (ohne die vollständige Adresse ihrer Seite), die Kampagnenparameter der Adresse (\`utm_…\` und den Kurzcode \`cf\` einer Visitenkarte oder einer Anwendung, der für alle, die ihn verwenden, gleich ist; die anderen, wie \`gclid\`, werden vor dem Senden entfernt), die Art des Geräts, die Browserfamilie, eine ungefähre Bildschirmbreite, die aktive Lesezeit, wie weit du gelesen hast, die gelesenen Teile der Seite, die angezeigten und auf dem Bildschirm gebliebenen Listen „Sets zum Ausrüsten“, das Öffnen des Menüs eines im Text genannten Produkts und die Klicks auf die Links der Website, der Produkte und der Listen. Kein Text, den du schreibst, wird gesendet, und deine IP-Adresse wird nie gespeichert: Sie dient im Moment nur dazu, die Anzahl der Sendungen zu begrenzen.

Dein Browser speichert eine zufällig gezogene, für diese Website eigene Kennung (\`mva.visitor\`, in seinem lokalen Speicher) höchstens 13 Monate ab ihrer Erstellung, ohne jemals verlängert zu werden, und eine Besuchskennung (\`mva.visit\`) bis zum Schließen des Tabs oder nach 30 Minuten ohne Aktivität. Ob angemeldet oder nicht, du wirst auf dieselbe Weise gezählt: Die Messung wird nie mit deinem Konto verknüpft. Die Messungen werden höchstens 25 Monate lang aufbewahrt und dann gelöscht.

Du kannst die Messung mit der Schaltfläche unten ablehnen: Dein Browser merkt sich diese Wahl (\`mva.measure\`) und sendet nichts mehr. Wenn dein Browser das Signal *Global Privacy Control* sendet, gilt es als Ablehnung, ohne weiteren Schritt.

## Die Besuchsstatistiken

Wenn du „Besuchsstatistiken“ akzeptierst (Schaltfläche „Akzeptieren“ oder „Auswählen“), aktiviert die Website PostHog, ein in der Europäischen Union gehostetes Statistikwerkzeug, das über die Adresse der Website aufgerufen wird. Es erfasst die aufgerufenen Seiten und den Weg durch die Website, einschließlich einer Aufzeichnung der Navigation (Scrollen, Klicks), um zu verstehen, wo die Seiten dich verlieren. Alles, was du schreibst, wird dabei verdeckt. Auch die oben beschriebenen Messungen der Website werden ihm übermittelt, ohne ihre Kennungen. Ohne deine Einwilligung zählt PostHog deinen Besuch nur anonym: Es setzt kein Cookie, speichert in deinem Browser nur deine Wahl, zeichnet dein Surfen nicht auf und erkennt dich von einem Tag zum nächsten nicht wieder (es zählt die Besucher über einen auf seinen Servern berechneten Hashwert, der jeden Tag erneuert wird). Mit oder ohne diese Einwilligung erhält PostHog auch die technischen Fehler der Seiten (Fehlermeldung, Seite, Browser), damit sie behoben werden können. Du kannst deine Einwilligung über „Cookies verwalten“ unten auf dieser Seite widerrufen, und die Aufzeichnung stoppt sofort. Die Schaltfläche „Meine Besuche nicht messen“ oben beendet auch diese anonyme Zählung, und das Signal *Global Privacy Control* gilt als Ablehnung von beidem.

Mit derselben Einwilligung lädt die Website auch Google Analytics, das Statistikwerkzeug von Google (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland), das sie ohne diese Einwilligung nie aufruft. Google Analytics erhält die aufgerufenen Seiten, das Scrollen, die Klicks auf andere Websites, darunter die Produktlinks, die Website, von der du kommst, die Art des Geräts und einen ungefähren Standort, der aus der IP-Adresse abgeleitet und nicht gespeichert wird. Es setzt die Cookies \`_ga\` und \`_ga_<Kennung>\`, die höchstens 13 Monate bestehen, und seine Daten werden 14 Monate aufbewahrt. Die Website aktiviert dort weder Google-Signale noch personalisierte Werbung: Sie nutzt es nur, um ihre Besuche zu zählen, mit der Search Console und Google Ads zu erfahren, woher sie kommen, und ihre Seiten zu verbessern. Google kann diese Daten in den Vereinigten Staaten verarbeiten, im Rahmen des Data Privacy Framework zwischen der Europäischen Union und den Vereinigten Staaten. Wenn du deine Einwilligung mit „Cookies verwalten“ widerrufst, hält Google Analytics sofort an und seine Cookies werden gelöscht; auch das Signal *Global Privacy Control* verhindert, dass es geladen wird.

## Google AdSense

Die Website bereitet die Anzeige von Werbung vor und lädt dafür das Skript von Google AdSense (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland). Google erhält dabei die IP-Adresse deines Geräts und die Adresse der Seite, wie bei jeder Datei, die es ausliefert. Derzeit wird keine Werbung angefordert oder angezeigt, und das Skript wird nicht geladen, wenn dein Browser das Signal *Global Privacy Control* sendet. Vor jeder Werbung wirst du um deine Einwilligung gebeten.
`,
    },
    translationNotice: 'Übersetzung zur Information; maßgeblich ist die französische Fassung.',
    frenchVersion: 'Die französische Fassung lesen',
  },
  panorama: {
    open: '360-Grad-Foto vergrößern',
    close: '360-Grad-Foto schließen',
  },

  slideshow: {
    label: 'Diashow der Fotos',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Diashow schließen',
    previous: 'Vorheriges Foto',
    next: 'Nächstes Foto',
    page: 'Seite des Fotos ansehen',
  },

  consent: {
    title: 'Ein kleines Cookie?',
    text: 'Die Website verwendet Cookies, die für ihren Betrieb notwendig sind, und mit deiner Einwilligung Besuchsstatistiken.',
    why: 'Mein Mini-Camper wird von einem Enthusiasten geschrieben, ohne Werbung: Zu sehen, welche Seiten dir helfen und wo du aussteigst, macht es möglich, sie zu verbessern.',
    continueWithoutAccepting: 'Weiter ohne zu akzeptieren',
    configure: 'Auswählen',
    accept: 'Akzeptieren',
    settingsTitle: 'Deine Einstellungen',
    essentials: 'Notwendig',
    essentialsDescription:
      'Die Anmeldung bei deinem Konto, die Sicherheit und deine Einstellungen. Immer aktiv.',
    statistics: 'Besuchsstatistiken',
    statisticsDescription:
      'Die gelesenen Seiten und der Weg durch die Website, erfasst von PostHog (Europäische Union) und Google Analytics (Google), ohne das, was du schreibst.',
    cancel: 'Abbrechen',
    validate: 'Bestätigen',
  },
  measure: {
    measured: 'Deine Besuche werden anonym gemessen.',
    refused: 'Deine Besuche werden in diesem Browser nicht gemessen.',
    privacySignal:
      'Dein Browser sendet das Signal Global Privacy Control: Deine Besuche werden nicht gemessen.',
    refuse: 'Meine Besuche nicht messen',
    resume: 'Messung wieder aufnehmen',
  },
  errors: {
    notFoundTitle: 'Seite nicht gefunden',
    notFoundText: 'Diese Seite gibt es nicht oder nicht mehr. Die Ratgeber warten auf dich.',
    errorTitle: 'Ein Fehler ist aufgetreten',
    errorText: 'Die Website hat ein Problem. Versuch es gleich noch einmal.',
    retry: 'Erneut versuchen',
    home: 'Zurück zur Startseite',
  },
  safetySign: {
    title: 'Sicherheit im Mini-Camper',
    more: 'Mehr erfahren',
    rules: {
      windows: 'Fenster immer einen Spalt offen',
      engine: 'Motor aus',
      fire: 'Kein Gas oder Feuer',
      heater: 'Keine Zusatzheizung',
      wood: 'Keine Bretter während der Fahrt',
    },
  },
};
