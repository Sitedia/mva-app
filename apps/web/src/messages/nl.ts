/**
 * The texts that the visitors read, in Dutch (DEC-299), in the shape of the French ones.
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
    name: 'Mijn omgebouwde auto',
    byline: 'par Ma Voiture Aménagée',
    locale: 'nl-NL',
    shortName: 'Mijn auto',
    devName: 'MVA Dev',
    localName: 'MVA Local',
    shareImageAlt:
      'Grijze omgebouwde SUV, portieren en achterklep open op een graspad, bed en kussens in beeld, herfstbos',
    homeTitle: 'Je auto ombouwen om in te slapen | Mijn omgebouwde auto',
    titleTemplate: '%s | Mijn omgebouwde auto',
    description:
      'Je auto ombouwen zonder te boren, er rustig in slapen en op roadtrip gaan in Frankrijk: praktische fiches, van de keuze van het matras tot de eerste nacht.',
    author: 'Cédric',
  },
  slugs: {
    sheets: 'gidsen',
    about: 'over-mij',
    architect: 'ai-architect',
    services: 'diensten',
    partners: 'samenwerken',
    contact: 'contact',
    chat: 'chat-met-leo',
    privacy: 'privacy',
    gearList: 'mijn-lijst',
    layoutCheck: 'inrichting-nakijken',
    // DEC-303, DEC-319: the words of the sections of the whole site, `/nl/kennis`.
    knowledge: 'kennis',
    roadtrips: 'roadtrips',
    photos: 'fotos',
    vehicles: 'autos',
    gear: 'uitrusting',
  },
  languages: {
    label: 'Taal van de site',
  },
  // GLIST-02, DEC-330: « Ma liste », and « Sauvegarder » on a sheet (GLIST-05).
  gearList: {
    title: 'Mijn checklist',
    close: 'Checklist sluiten',
    intro:
      'Vink aan wat je al hebt: de rest moet je nog regelen. Je checklist staat hier klaar bij je volgende bezoek.',
    unavailable: 'De checklist is op dit moment niet beschikbaar. Probeer het zo nog eens.',
    count: (ready: number, total: number) => `Klaar: ${ready} van ${total}`,
    seeItem: (item: string) => `Bekijk de gids: ${item}`,
    optionalTitle: 'Optioneel',
    notesTitle: 'Notities',
    notesPlaceholder: 'Een maat, iets om te kopen, iets om na te kijken…',
    wishListTitle: 'Mijn Amazon-lijst',
    save: 'Opslaan',
    copied: 'Link gekopieerd',
    memory:
      'Je checklist blijft een jaar bewaard in een cookie in je browser, zonder account. Je notities staan niet in de link.',
    reset: 'Wissen',
    resetQuestion: 'Je vinkjes en je notities wissen?',
    resetCancel: 'Annuleren',
    received: 'Deze link bevat een checklist, en je hebt er al een op dit apparaat.',
    receivedReplace: 'Die uit de link nemen',
    receivedKeep: 'De mijne houden',
  },
  // DEC-321: the banner of the announcements under the header.
  announcements: {
    close: 'Melding sluiten',
  },
  navigation: {
    label: 'Hoofdnavigatie',
    home: 'Praktische fiches',
    guides: 'Praktische gidsen',
    layoutCheck: 'Mijn inrichting nakijken',
    vehicles: "Auto's om in te richten",
    travels: "Foto's van de tochten",
    chat: 'Mijn inrichting maken',
    roadtrips: 'Roadtrips',
    gear: 'Mijn uitrustingstests',
    about: 'Wie ben ik?',
    documents: 'Kennisbank',
    account: 'Gebruikersruimte',
    signedIn: 'Je bent ingelogd',
    openMenu: 'Het menu van Mijn omgebouwde auto openen',
    darkMode: 'Donkere modus',
    closeMenu: 'Het menu sluiten',
    lightMode: 'Lichte modus',
  },
  refusals: {
    READER_SIGN_IN_REQUIRED:
      'Je hebt de gratis vragen van vandaag gebruikt. Met een gratis account krijg je er meer.',
    READER_QUOTA_EXCEEDED:
      'Je hebt al je vragen van vandaag gebruikt. Kom morgen terug, vanaf middernacht.',
    CONVERSATION_CEILING_REACHED:
      'De assistent heeft vandaag veel vragen beantwoord en rust uit. Kom morgen terug, vanaf middernacht.',
    CONVERSATION_MODEL_QUOTA_EXCEEDED:
      'De assistent is op dit moment erg gevraagd. Probeer het over een paar minuten opnieuw.',
    CONVERSATION_MODEL_UNAVAILABLE:
      'De assistent kon niet antwoorden. Probeer het zo meteen opnieuw.',
    CONVERSATION_ANSWER_REFUSED:
      'Dit antwoord voldoet niet aan de gebruiksvoorwaarden van de site. Excuses voor het ongemak: je kunt je vraag anders formuleren.',
    VALIDATION_FAILED: 'De vraag moet tussen 2 en 2.000 tekens lang zijn.',
    QUESTION_PERSONAL_DATA:
      'Je vraag bevat persoonsgegevens (e-mailadres, telefoon, adres, naam…). Haal ze weg en stel de vraag opnieuw.',
    QUESTION_OFF_TOPIC:
      'De assistent beantwoordt alleen vragen over reizen en overnachten in een omgebouwde auto. Formuleer je vraag rond je auto.',
    other: 'De dienst reageert op dit moment niet. Probeer het zo meteen opnieuw.',
    signIn: 'Inloggen',
    signUp: 'Account aanmaken',
    articles: 'De gidsen lezen',
  },
  assistant: {
    name: 'Léo',
  },
  home: {
    heading: 'Reis vrij met je auto',
    definition: {
      start: 'Een ',
      term: 'omgebouwde auto',
      end: ' is een gewone auto waarin je legt wat je nodig hebt om te slapen en te reizen: een matras, vaak op een brug tussen de stoelen (een steun die de ruimte achter de voorstoelen opvult), en een paar tassen.',
      more: 'Of het nu een ludospace (een hoge auto zoals de Berlingo), een stationwagen, een SUV of een stadsauto is, je blijft hem dagelijks gebruiken: het is geen busje en geen camper.',
    },
    definitionLink: "Ontdek omgebouwde auto's",
    author:
      'Voor mij is een roadtrip vrijheid, weer contact met de natuur en het plezier om de tijd te nemen. Hier vertel ik over mijn tochten, de uitrusting die ik meeneem en wat ik onderweg leer.',
    authorLink: 'Mijn verhaal en mijn manier van reizen',
    kits: {
      title: 'Mijn ‘No-kit’-filosofie',
      intro:
        'Ik reis zonder kit en zonder kist, uit eenvoud en liefde voor minimalisme: een matras op een brug tussen de stoelen en een paar tassen zijn genoeg om vlak te slapen. In een auto heeft een kit uit de handel vaak drie nadelen:',
      drawbacks: [
        {
          name: 'Zijn gewicht',
          text: 'meer dan 50 kg bij één op de vier kits, die je bij elke installatie moet optillen.',
        },
        { name: 'Zijn prijs', text: 'meer dan € 1.000 bij de helft van de kits.' },
        {
          name: 'Zijn gevaar',
          text: 'sommige kits zijn niet opvouwbaar, terwijl ze tijdens het rijden veilig in de kofferbak opgeborgen zouden moeten zijn.',
        },
      ],
      choice:
        'Reizen zonder kit is de keuze die ik op deze site als eerste aanraad: het maakt een roadtrip discreet en een stuk eenvoudiger.',
      link: 'Het nut van kisten afwegen',
    },
    sections: {
      title: 'Begin het avontuur!',
      sheetsTitle: (count: number) => `${count} praktische fiches, zonder kit`,
      gearTitle: 'Mijn uitrustingstests',
      documentsTitle: 'Mijn kennisbank',
      vehiclesTitle: (count: number) => `${count} auto's om in te richten`,
      roadtripsTitle: (count: number) => `${count} fotoalbums van de tochten`,
      sheets: 'Slapen, koken, licht hebben, vertrekken, in de volgorde van het traject.',
      vehicles: 'De lengte van het bed en de afmetingen, model per model.',
      layoutCheck: 'Een paar vragen, en wat beter kan.',
      roadtrips: 'Mijn roadtrips, in beeld.',
      gear: 'Wat ik echt meeneem.',
      documents: 'Lessen en ervaringen van reizigers.',
    },
  },
  articles: {
    metaTitle: 'Praktische gidsen om je auto om te bouwen',
    heading: (count: number) => `De ${count} onmisbare praktische fiches om je auto om te bouwen`,
    description:
      'Alle gidsen van Mijn omgebouwde auto, gevoed door ervaringen: bivak, slapen, koken, energie en organisatie om in je auto te slapen en te reizen.',
    intro: (count: number) =>
      `Bouw je auto om in ${count} fiches, om er rustig in te slapen, te koken, licht te hebben en op roadtrip te gaan door Frankrijk, zonder inrichtingskist.`,
    stages: 'Etappes van het traject',
    all: 'Alles',
    empty: 'Nog geen artikelen.',
    pagination: 'Paginering',
    previous: 'Vorige pagina',
    next: 'Volgende pagina',
    page: (page: number) => `Pagina ${page}`,
    stageTitle: (name: string) => `Je auto ombouwen: ${name.toLowerCase()} | Mijn omgebouwde auto`,
    stageDescription: (name: string) =>
      `De etappe ‘${name}’ van het traject van Mijn omgebouwde auto: de fiches om te slapen en te reizen in een omgebouwde auto, zonder te boren.`,
    stageHeading: (name: string) => `Je auto ombouwen: ${name.toLowerCase()}`,
    stageIntro: (name: string, count: number) =>
      `${count} praktische fiche${count > 1 ? 's' : ''} voor de etappe ‘${name}’: slapen en reizen in een omgebouwde auto, zonder te boren.`,
  },
  vehicles: {
    title: "Auto's die je kunt inrichten om in te slapen, model per model",
    metaTitle: 'Ingerichte auto om in te slapen: welk model kies je?',
    description:
      'Lengte van de slaapplaats, breedte tussen de wielkasten, binnenhoogte en matras voor elk model: Dacia, Renault, Citroën, Peugeot, Volkswagen, Tesla…',
    intro: (count: number) =>
      `${count} modellen per merk gerangschikt, elk met de lengte van de slaapplaats, de binnenafmetingen en een inrichting zonder te boren.`,
    empty: 'Nog geen voertuigfiches.',
    back: "Terug naar de auto's",
    brands: 'Merken',
    allBrands: 'Alle',
    otherModels: 'Andere modellen',
    bedLength: (meters: string) => `Slaapplaats ${meters} m`,
    bedRange: (shortest: string, longest: string) => `Slaapplaats ${shortest} tot ${longest} m`,
    seats: (count: number) => `${count} ${count === 1 ? 'zitplaats' : 'zitplaatsen'}`,
  },
  /** DEC-373: the table and the drawing of the sizes of a vehicle sheet. */
  vehicleSizes: {
    title: (name: string) => `Afmetingen van het bed, ${name}`,
    size: 'Afmeting',
    measure: 'Maat',
    setups: {
      banquette: 'Achterbank neergeklapt',
      pont: 'Achterbank neergeklapt, met stoelbrug',
      'place-avant': 'Passagiersstoel omlaag, voor één persoon',
      'sieges-retires': 'Stoelen verwijderd',
      kit: 'Kit van de fabrikant',
    },
    range: (from: string, to: string) => `${from} tot ${to}`,
    sizes: {
      bedLength: 'Lengte van het bed',
      bedLengthFront: 'Lengte met de voorstoel',
      footWidth: 'Breedte bij de voeten, tussen de wielkasten',
      headWidth: 'Breedte bij het hoofd',
      headroom: 'Vrije hoogte boven het bed',
    },
    caution: 'bed op een plank, een projectiel bij een botsing: niet nadoen',
    layouts: {
      title: 'De mogelijke configuraties',
      none: 'Voor dit voertuig is nog geen configuratie gecontroleerd.',
      names: {
        'deux-places-arriere': 'Twee personen achterin',
        'une-place-arriere': 'Eén persoon achterin',
        'une-place-passager': 'Eén persoon, over de hele lengte',
        'plancher-fourgonnette': 'Kale vloer van een kleine bestelwagen',
      },
      kitName: (name: string, maker: string) =>
        `Twee personen achterin met de kit ${name} van ${maker}`,
      homemadeName: (maker: string) =>
        `Twee personen achterin met de zelfgebouwde kist van ${maker}`,
      variantNames: {
        pack: 'Twee personen achterin met kit',
        'sieges-retires': 'Twee personen achterin, stoelen verwijderd',
      },
      texts: {
        'deux-places-arriere':
          'De hele achterbank is neergeklapt; de matras loopt van de rugleuningen voorin tot de achterklep, over een stoelbrug.',
        'une-place-arriere':
          'Het grote deel van de achterbank is neergeklapt; het andere blijft rechtop.',
        'une-place-passager':
          'De passagiersstoel is neergeklapt; de matras loopt van het dashboard tot de achterklep.',
        'plancher-fourgonnette': 'De matras ligt op de laadvloer, achter de voorstoelen.',
        pack: 'Het bed klapt uit een kist in de kofferbak: het ligt hoger, dus dichter bij het plafond.',
        caisson:
          'Het bed rust op een kist die voor het rijden in de kofferbak opvouwt, met de achterbank omhoog.',
        'sieges-retires':
          'De matras ligt op de vloer, op de plaats van de verwijderde achterstoelen.',
      },
      /** DEC-422: what each kind of bed is good for, the same on every car. */
      advantages: {
        onePerson: ['Je gebruikt de achterbank om achterin te zitten'],
        twoPeople: [
          'Je slaapt met z’n tweeën, of hebt een groot bed voor jezelf',
          'Alleen berg je al je spullen op langs één kant van het bed',
        ],
        kit: ['Een kant-en-klare oplossing', 'Comfort en bergruimte'],
        homemade: ['Een bed op jouw maat, om zelf te bouwen'],
      },
      budget: (amount: string) => `Budget: ongeveer ${amount}`,
      budgetCovers: {
        'pont-1': 'Een stoelbrug en een matras',
        'pont-2': 'Een stoelbrug en twee eenpersoonsmatrassen',
        'matelas-1': 'Een eenpersoonsmatras',
        'matelas-2': 'Twee eenpersoonsmatrassen',
        kit: 'De kit met zijn matras',
        'kit-maison': 'Het hout, het beslag en het matras',
      },
      /** DEC-429: the beds that were studied and set aside. */
      discouraged: {
        title: 'Niet aanbevolen configuraties',
        rear: 'Achterin, voor één of twee personen',
        open: 'Waarom?',
        ceiling: {
          short: (size: string) => `Plafond te laag: ${size} boven het matras`,
          why: (size: string, least: string) =>
            `Tussen de bovenkant van het matras en het plafond is minstens ${least} nodig om je om te draaien en te installeren. Hier blijft met een dun matras van 5 cm ${size} over.`,
        },
        seat: {
          short: (weight: string) => `Passagiersstoel beperkt tot ${weight}`,
          why: (weight: string) =>
            `Volgens de handleiding draagt de naar voren geklapte rugleuning van de passagiersstoel hoogstens ${weight}: minder dan het gewicht van een volwassene. Erop liggen kan de auto beschadigen.`,
        },
        length: {
          short: (size: string) => `Bed te kort: ${size}`,
          why: (size: string, least: string) =>
            `Er is minstens ${least} nodig om te liggen, zelfs opgerold. Hier meet het bed ${size}.`,
        },
        /** DEC-445: a mattress for one on a bench that only folds whole. */
        bench: {
          short: 'Achterbank uit één stuk',
          why: 'De achterbank klapt in één stuk neer. Een matras voor één persoon bedekt er maar een deel van: de rest is onbeschermd en kan beschadigen onder het gewicht van je spullen.',
        },
        seeOthers: 'De configuraties hierboven zijn geschikter.',
        noOther:
          'Wij raden in deze auto geen enkel bed aan. Ga erin liggen om je eigen oordeel te vormen.',
      },
      weight: (kilograms: number) => `${kilograms} kg`,
      atMost: (kilograms: number) => `hoogstens ${kilograms} kg`,
      tallest: (size: string) => `Max. lengte: ${size}`,
      anySize: 'Elke lichaamslengte',
      about: size => `ongeveer ${size}`,
      estimated: 'Schatting, na te meten in je auto',
      idea: {
        label: 'Een idee om te proberen',
        two: 'Twee personen achterin, om zelf te maken',
        one: 'Eén persoon, over de hele lengte, om zelf te maken',
        text: 'Een kit in meerdere delen, op jouw maat, die volledig in de kofferbak wordt opgeborgen, met de achterbank omhoog, voordat je weer gaat rijden.',
      },
      allViews: 'De aanzichten van het bed',
      criteria: {
        length: 'Lengte van het matras',
        headWidth: 'Breedte van het matras bij de schouders',
        footWidth: 'Breedte van het matras bij de voeten',
        width: 'Breedte van het matras',
        headroom: 'Hoogte boven het bed',
        bench: 'Achterbank',
        seat: 'Passagiersstoel',
        bootDepth: 'Diepte van de kofferbak, achterbank rechtop',
      },
      notes: { monobloc: 'uit één stuk', option: 'in twee delen, als optie' },
      sizesTitle: 'Maten',
      warnings: {
        driver:
          'De bestuurdersstoel moet altijd vrij blijven. Staat hij naar voren geschoven of gekanteld, dan moet hij binnen enkele seconden terug kunnen in de rijstand, zonder dat de inrichting hem blokkeert.',
        stowing:
          'Elke kit moet opgeborgen en vastgezet zijn in de kofferbak voordat je weer gaat rijden.',
        sizes:
          'De maten kunnen per uitvoering verschillen of fouten bevatten. Controleer altijd de maten van de auto voordat je iets koopt.',
      },
      only: (names: string) => `alleen ${names}`,
      atLeast: (size: string) => `${size} nodig`,
      criterion: (name: string, text: string) => `${name}: ${text}`,
      split: 'in twee delen',
      flat: 'klapt plat',
      open: 'Bekijk de matrasmaten',
      close: 'Sluiten',
      views: {
        volume: 'Ruimtelijk',
        top: 'Van boven',
        side: 'Van opzij',
      },
      words: {
        front: 'voor',
        tailgate: 'achterklep',
        bridge: 'stoelbrug',
        box: 'kist',
        length: 'lengte van het matras',
        width: 'breedte',
        height: 'hoogte',
      },
    },
    sourcesLabel: (count: number) => (count === 1 ? 'Bron: ' : 'Bronnen: '),
    /** DEC-446: over the link toward « Vérifier mon aménagement ». */
    checkText: 'Is je auto al ingericht? Een paar vragen volstaan om te zien wat beter moet.',
    measureTitle: 'Meet je auto op in 2 minuten',
    measureIntro:
      'Twee auto’s van hetzelfde model kunnen verschillen. Voordat je een matras koopt:',
    measureSteps: [
      'Klap de achterbank neer en ga erin liggen met de achterklep dicht: dat is de beste test.',
      'Lengte: van de gesloten achterklep tot de rug van de voorstoelen, helemaal naar voren geschoven.',
      'Lengte aan de passagierskant: van de gesloten achterklep tot het dashboard, met de passagiersstoel neergeklapt.',
      'Breedte: tussen de wielkasten, op het smalste punt.',
      'Hoogte: van de neergeklapte rugleuning tot het plafond, min de dikte van het matras.',
    ],
  },
  article: {
    updated: (date: string) => `Bijgewerkt op ${date}`,
    summary: 'In het kort',
    signedBy: (author: string) => `— ${author}`,
    testimonySource: 'Bron',
    caution: (subject: string) => `⚠ Niet nadoen: ${subject}`,
    moreTestimonies: 'Meer getuigenissen',
    enlarge: 'Foto vergroten',
    playVideo: (title: string) => `Video afspelen: ${title}`,
    // VIDEO-06, DEC-359: under a video not to reproduce, toward the sheet of its risk.
    videoUpcoming: (publishedAt: string) =>
      `Video online op ${new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(publishedAt))} UTC`,
    videoCaution: (subject: string) => `⚠ Niet nadoen: de fiche over ${subject} legt uit waarom`,
    gear: 'Kits om je uit te rusten',
    nextSheetTitle: 'Naar de volgende gids',
    seeOuting: 'Bekijk de trip',
    nextTitle: 'Verder lezen',
    back: 'Terug naar de fiches',
    // DEC-253: the signature under the date of a sheet, beside the photo of the author: « Cédric, concepteur de… ».
    signature: 'ontwerper van omgebouwde auto’s',
  },
  conversation: {
    title: 'Toegepast op jouw project',
    label: 'Je bericht',
    askChip: (question: string) => `Vraag het aan Léo: ${question}`,
    retrying: 'Léo is erg gevraagd: nieuwe poging…',
    send: 'Versturen',
    over: 'Dit gesprek heeft het maximale aantal berichten bereikt.',
    restart: 'Nieuw gesprek',
  },
  leo: {
    launch: 'Vraag het Léo',
    title: 'Léo, AI-assistent',
    hello: 'Hallo, ik ben Léo, de AI van Ma Voiture Aménagée.',
    question: 'Wat is je vraag?',
    close: 'Gesprek sluiten',
  },
  chatPage: {
    title: 'Mijn inrichting maken',
    description:
      'Stel je vraag aan Léo, de AI van Mijn omgebouwde auto: slapen, koken, licht hebben en op roadtrip gaan in een omgebouwde auto.',
    opener:
      'Stel je vraag over de inrichting van je auto: slapen, koken, licht, je wassen of op roadtrip gaan. De antwoorden steunen op de fiches en de getuigenissen van de site, en soms wordt je om een verduidelijking gevraagd, voor een advies dat bij je reis past. Wat is je vraag?',
    openerReply: 'Hoe slaap je in je auto?',
  },
  chat: {
    send: 'Vraag het aan de AI',
    steps: ['Zoeken in de kennisbank …', 'Bronnen selecteren …', 'Antwoord schrijven …'],
    headerPlaceholder: 'Vraag het aan Léo…',
    searchPlaceholder: 'Zoeken',
    close: 'Sluiten',
  },
  safety: {
    title: (count: number) => `Veiligheid (${count})`,
    plain: 'Veiligheid',
    more: 'meer weten',
  },
  answerDetails: {
    sources: (count: number) => `Bronnen (${count})`,
    close: 'Sluiten',
    readMore: (count: number) => `Lees ook (${count})`,
    testimonies: 'Getuigenissen',
    source: 'Bron',
    raw: 'Ruwe gegevens',
    rawLoading: 'De kennisbank wordt gelezen…',
    rawRefused: 'De ruwe gegevens zijn voorbehouden aan de ingelogde beheerder.',
    rawQuestion: 'Vraag',
    anchors: 'Ankers',
    edges: 'Doorlopen relaties',
    chapters: 'Opnieuw gerangschikte hoofdstukken',
    communities: 'Gemeenschappen',
    copy: 'JSON kopiëren',
    copied: 'JSON gekopieerd',
    json: 'Volledige JSON',
    sourcesTitle: 'Bronnen',
  },
  answerActions: {
    copy: 'Kopiëren',
    copied: 'Gekopieerd',
    share: 'Delen',
  },
  answerNotice: {
    notice: (size: string | null) =>
      `Antwoord gegenereerd door Léo, AI getraind en gespecialiseerd in het ombouwen van auto's${size ? ` (${size})` : ''}. De officiële teksten, je verzekeraar en de handleiding van de fabrikant zijn doorslaggevend.`,
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} concepten, ${testimonies} ervaringen en ${relations} relaties`,
    reply: (reply: string) => `Antwoorden ‘${reply}’`,
  },
  stickyField: {
    send: 'Versturen',
    thinking: 'Léo bereidt zijn antwoord voor…',
    assistant: 'Léo, AI',
    specialty: "gespecialiseerd in het ombouwen van auto's",
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} concepten · ${testimonies} getuigenissen · ${relations} relaties`,
  },
  /** METH-01 to METH-04, DEC-375: « Sources et méthode », how each page is made. */
  method: {
    sentence: (page: MethodPageKind, counts: MethodCounts) =>
      methodSentence(
        'nl-NL',
        {
          sheet: 'Deze gids is gebaseerd',
          lesson: 'Deze les is gebaseerd',
          page: 'Deze pagina is gebaseerd',
        }[page],
        [
          counted(
            counts.notions,
            'op één begrip uit de kennisbank van Cédric',
            n => `op ${n} begrippen uit de kennisbank van Cédric`,
          ),
          counted(
            counts.experiences,
            'op één van zijn eigen ervaringen',
            n => `op ${n} van zijn eigen ervaringen`,
          ),
          counted(
            counts.testimonies,
            'op één verhaal van reizigers',
            n => `op ${n} verhalen van reizigers`,
          ),
          counted(
            counts.measures,
            'op één meting die hij zelf deed',
            n => `op ${n} metingen die hij zelf deed`,
          ),
        ],
        counted(counts.sources, 'onderbouwd door één bron', n => `onderbouwd door ${n} bronnen`),
      ),
    written: 'De tekst is geschreven met AI, uitsluitend op basis van deze kennisbank',
    link: 'hoe de site wordt gemaakt',
    reviewedBy: 'Franse versie nagelezen door',
    reviewedOn: (date: string) => `op ${date}`,
    panel: 'Gebruikte methode',
    // METH-03: over the list of the notions of the panel.
    panelIntro: (count: number) =>
      `Deze pagina is geschreven op basis van ${count > 1 ? `${count} begrippen die` : 'één begrip dat'} de auteur heeft vastgelegd in de kennisbank:`,
    allNotions: (count: number) => `Bekijk alle ${count} begrippen`,
    askNotion: (name: string) => `Wat weet de kennisbank over ‘${name}’?`,
  },
  articleNotice: {
    title: 'Geschreven door een liefhebber',
    text: 'De genoemde regels gelden in Frankrijk. De officiële teksten, je verzekeraar en de handleiding van de fabrikant zijn doorslaggevend, en ieder blijft verantwoordelijk voor zijn eigen keuzes.',
    translated: 'Vertaald uit het Frans, kan fouten bevatten.',
  },
  // SEO-10, DEC-376: the words of the Markdown version of a page.
  markdown: {
    address: 'Pagina: ',
    reviewed: (author: string, date: string) => `Nagelezen door ${author} op ${date}`,
    author: (author: string) => `Auteur: ${author}, ontwerper van omgebouwde auto's`,
    scope:
      "Bereik: personenauto's en kleine bestelwagens, op het Franse vasteland; een inrichting die los in de auto ligt, zonder iets vast te maken (‘No-kit’)",
    // DEC-390: the rules of the safety sign and the philosophy of the site, the same in every file.
    safetyIntro: "Deze regels gelden voor alle pagina's van de site, wat het onderwerp ook is.",
    safetyReasons: {
      windows:
        'ongeveer 1,5 cm is een minimum, ook bij regen of strenge kou; met dichte ramen wordt de lucht niet meer ververst en hopen CO2 en vocht zich op.',
      engine:
        'slapen met draaiende motor kan leiden tot een dodelijke koolmonoxidevergiftiging, vooral als sneeuw de uitlaat verstopt.',
      fire: 'in de auto kan een brander of vlam leiden tot brand en vergiftiging door koolmonoxide, een onzichtbaar en geurloos gas; de brander gaat alleen buiten aan.',
      heater:
        'een verwarming op gas, petroleum of met vlam in de auto geeft hetzelfde gas af; een winterslaapzak en een warmwaterkruik houden je warm zonder dit risico.',
      wood: 'een plank mag het bed dragen als je stilstaat; voor je rijdt, berg je haar klemvast op in de kofferbak, met de achterbankleuning rechtop. Blijft ze in de auto liggen, dan buigt ze niet bij een botsing en wordt ze een projectiel, zelfs goed vastgezet; een halfstijve brug tussen de stoelen en zachte tassen vervangen haar.',
    },
    safetySources: 'Enkele bronnen (in het Frans, Engels en Duits):',
    philosophyTitle: 'De filosofie van de site: ‘No-kit’',
    philosophyIntro:
      'Ma Voiture Aménagée helpt je slapen en reizen in je dagelijkse auto (stadsauto, stationwagen, SUV, kleine bestelwagen), op het Franse vasteland. Lees de adviezen binnen dat kader.',
    philosophy: [
      'Niets vastgemaakt: geen schroeven, geen boorgaten, geen lijm; de inrichting ligt los in de auto, die in minder dan 15 minuten leeg is en terug in de fabrieksopstelling staat.',
      'Klaar om te rijden: voor vertrek wordt het bed opgeruimd en worden matras, brug tussen de stoelen en tassen klemgezet of vastgesjord.',
      'Een grijze zone vermeden: in Frankrijk vereist een ingrijpende verbouwing van het voertuig een nieuwe keuring voor goedkeuring (Franse verkeerswet, artikel R321-16: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006841763); een losse inrichting, zonder iets vast te maken, blijft daarbuiten, en je verzekeraar bevestigt wat gedekt is.',
      'Weinig spullen: een matras, een brug tussen de stoelen, verduisteringen en zachte tassen volstaan om te beginnen.',
      'Ervaring en bronnen: de roadtrips van de auteur, getuigenissen met de naam van wie ze schreef en maten met hun bron; de site inspireert, en ieder kiest vrij.',
    ],
    product: 'Product: ',
    photo: 'Foto: ',
    panorama: '360-gradenfoto: ',
    context: 'Context uit de kennisbank',
    contextIntro: 'Wat de kennisbank van de site nog meer over dit onderwerp weet.',
    lexicon: 'Woordenlijst',
    further: 'Verder lezen',
    previous: 'Vorige pagina: ',
    next: 'Volgende pagina: ',
    questions: 'Vragen voor Léo, de assistent van de site: ',
    languages: 'In andere talen: ',
    label: (text: string) => `${text}: `,
  },
  legalNotice: {
    title: 'Regelgevende informatie ter indicatie',
    text: 'ze geldt voor Frankrijk en kan onjuist of verouderd zijn; de officiële tekst, het gemeentehuis, je verzekeraar of de handleiding van de fabrikant zijn doorslaggevend, en deze site, geschreven door een particulier, is geen juridische bron.',
  },
  documents: {
    title: 'Kennisbank',
    metaTitle: 'Kennisbank van de omgebouwde auto',
    description:
      'De begrippen van de omgebouwde auto, één per pagina, met getuigenissen van reizigers. Elk document verwijst naar zijn praktische fiche.',
    pageTitle: (page: number) => `Kennisbank, pagina ${page}`,
    pageDescription: (page: number) =>
      `Pagina ${page} van de kennisbank van de omgebouwde auto: de begrippen, één per pagina, met getuigenissen van reizigers.`,
    searchLabel: 'Zoeken in de kennisbank',
    searchPlaceholder: 'Een begrip, een uitrusting, een plek…',
    searchButton: 'Zoeken',
    resultsTitle: (query: string) => `Zoeken: ‘${query}’`,
    count: (count: number) =>
      count === 0
        ? 'Geen enkel document komt overeen.'
        : `${count} resulta${count > 1 ? 'ten' : 'at'}.`,
    noResult: 'Niets gevonden in de kennisbank: stel de vraag liever aan Léo.',
    all: 'De hele kennisbank',
    empty: 'De kennisbank komt binnenkort.',
    testimonies: (count: number) => `${count} getuigenis${count > 1 ? 'sen' : ''}`,
    sheet: 'Praktische fiche',
    testimoniesTitle: 'Getuigenissen',
    related: 'Verwante begrippen',
    products: 'De uitrusting',
    kindTitle: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const title = {
        lecon: 'De lessen van de omgebouwde auto',
        temoignages: 'De getuigenissen van reizigers in een omgebouwde auto',
        vecus: 'De ervaringen van de auteur in een omgebouwde auto',
        video: "De video's van de omgebouwde auto",
      }[kind];
      return page > 1 ? `${title}, pagina ${page}` : title;
    },
    kindDescription: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const description = {
        lecon:
          'De lessen van de kennisbank: elk begrip van de omgebouwde auto uitgelegd, met zijn praktische fiche.',
        temoignages:
          'De getuigenissen van reizigers in een omgebouwde auto, per thema gebundeld: wat ze doen, waarin ze verschillen, wat ze aanraden.',
        vecus:
          'De ervaringen van de auteur in een omgebouwde auto, per thema gebundeld, zoals hij ze heeft verteld.',
        video:
          "De video's van de auteur, zijn tests in een omgebouwde auto, elk met zijn transcriptie.",
      }[kind];
      return page > 1 ? `Pagina ${page}. ${description}` : description;
    },
    fiche: 'Verdieping van de fiche:',
    sheetTitle: 'De volledige gids',
    themeLink: (name: string, count: number) => `${name} (${count})`,
    experiencesTitle: 'De ervaringen van de auteur',
    // VIDEO-04, DEC-359: the title of the transcript of the page of a video.
    transcriptTitle: 'De transcriptie van de video',
    back: 'Terug naar de lessen',
  },
  product: {
    see: (shop: string) => `Bekijken op ${shop}`,
    partner: 'Partnerlink, kan een commissie opleveren',
    // DEC-454: the gear that the author takes today, and the link to his road trips.
    current: 'Op dit moment in gebruik op mijn roadtrips',
    seeOutings: 'Mijn uitstapjes bekijken',
  },
  gear: {
    title: 'Mijn uitrustingstests voor een roadtrip',
    metaTitle: 'Uitrusting voor een omgebouwde auto',
    metaDescription:
      'De uitrusting die ik meeneem om in de auto te slapen en te reizen, per behoefte: slapen, gordijnen, opbergen, stroom, warm water, hygiëne en licht.',
    // SHOW-12, DEC-339: the page of the test of a product.
    testTitle: 'De test',
    testInProgress: 'De test van dit product wordt nog geschreven.',
    back: 'Terug naar mijn tests',
    productTitle: (name: string) => `${name}, de test`,
    productDescription: (name: string) =>
      `De test van ${name}, uitrusting die de auteur van de site meeneemt op roadtrips.`,
  },
  account: {
    answersTitle: 'Mijn vragen',
    answerDate: (date: string) => `Gesteld op ${date}`,
    noAnswer: 'Nog geen vragen.',
    signInTitle: 'Welkom terug',
    signUpTitle: 'Je account aanmaken',
    gain: (limit: number) => `Met een gratis account: ${limit} vragen per dag aan de assistent.`,
    gainUnknown: 'Met een gratis account stel je meer vragen aan de assistent.',
    modes: 'Keuze',
    signIn: 'Inloggen',
    signUp: 'Account aanmaken',
    google: 'Doorgaan met Google',
    or: 'of met je e-mailadres',
    email: 'E-mailadres',
    password: 'Wachtwoord',
    passwordHint: 'Minstens 8 tekens.',
    forgotten: 'Wachtwoord vergeten?',
    withoutAccount: 'Doorgaan zonder account',
    waiting: {
      google: 'Inloggen met Google…',
      password: 'Je adres wordt gecontroleerd…',
      session: 'Je sessie wordt geopend…',
      done: 'Je bent ingelogd',
    },
    slow: 'Het inloggen duurt langer dan verwacht.',
    retry: 'Opnieuw proberen',
    cancel: 'Annuleren',
    noGoogleAccount:
      'Het inloggen met Google is niet voltooid: er is geen account gekozen. Je kunt het opnieuw proberen.',
    resetSent:
      'Als er een account bestaat voor dit adres, is er net een e-mail verstuurd om een nieuw wachtwoord te kiezen.',
    resetNeedsEmail: 'Vul eerst je e-mailadres in.',
    verificationSent:
      'Er is net een verificatie-e-mail verstuurd. Open de link erin om al je vragen te kunnen gebruiken.',
    errors: {
      'auth/invalid-credential': 'Onjuist adres of wachtwoord.',
      'auth/wrong-password': 'Onjuist adres of wachtwoord.',
      'auth/user-not-found': 'Onjuist adres of wachtwoord.',
      'auth/email-already-in-use': 'Er bestaat al een account voor dit adres: log in.',
      'auth/weak-password': 'Kies een wachtwoord van minstens 8 tekens.',
      'auth/invalid-email': 'Dit e-mailadres is ongeldig.',
      'auth/too-many-requests': 'Te veel pogingen. Probeer het over een paar minuten opnieuw.',
      'auth/network-request-failed': 'De verbinding is mislukt. Controleer je netwerk.',
      READER_EMAIL_DOMAIN_BLOCKED:
        'Wegwerp-e-mailadressen worden niet geaccepteerd. Gebruik je gewone adres.',
      READER_SESSION_INVALID: 'De sessie is verlopen. Begin opnieuw.',
      other: 'De verbinding is mislukt. Probeer het zo meteen opnieuw.',
    },
    title: 'Mijn account',
    signedInAs: 'Ingelogd met',
    verified: 'Adres geverifieerd',
    unverified:
      'Adres nog niet geverifieerd: open de link in de verificatie-e-mail. Niet ontvangen? Log uit en log opnieuw in, dan wordt er een nieuwe e-mail verstuurd.',
    questionsLeft: (remaining: number, limit: number) =>
      `Vragen aan de assistent vandaag: ${remaining} van ${limit}.`,
    signOut: 'Uitloggen',
    deleteTitle: 'Mijn account verwijderen',
    deleteText: (email: string) =>
      `Je account ${email} wordt verwijderd, en de identificatie ervan wordt uit je vragen gehaald. Vul ter bevestiging je e-mailadres in.`,
    deleteConfirm: 'Definitief verwijderen',
    deleteMismatch: 'Het adres komt niet overeen met dat van het account.',
  },
  about: {
    title: 'Wie ben ik?',
    metaDescription:
      'Mijn omgebouwde auto is een persoonlijke blog: mijn manier van reizen en slapen in de auto, mijn keuzes en mijn roadtripfilosofie.',
    photoAlt: 'Cédric, aan de rand van een klif bij zonsondergang',
    intro:
      'Ik heet Cédric. Ik ben software-ingenieur en trek vaak met mijn omgebouwde auto naar het zuiden van Frankrijk, de bergen, de zee of het platteland.',
    blogTitle: 'Een persoonlijke blog',
    blogText:
      'Mijn omgebouwde auto is een persoonlijke blog. Ik vertel er over mijn manier van reizen en slapen in de auto, zoals ik die onderweg beleef. Wat ik schrijf, is alleen voor mijn rekening: het zijn mijn ervaringen, geen regels.',
    philosophyTitle: 'Mijn roadtripfilosofie',
    philosophyText:
      'Mijn roadtripfilosofie past in een paar woorden: ‘No-kit’, minimalisme, discretie en respect voor de natuur. Ik neem weinig mee, ik maak niets vast in de auto, ik blijf onopvallend waar ik slaap en ik laat elke plek achter zoals ik hem heb aangetroffen.',
    choiceTitle: 'Mijn keuzes, geen regels.',
    choiceText:
      'Ik reis niet met een daktent en ook niet met een inrichtingsbox: uit eenvoud en liefde voor minimalisme, en voor de gemoedsrust van niet te veel mee te slepen. Dat is mijn keuze. Ieder reist zoals hij wil, en die oplossingen zijn misschien wel de juiste voor jou.',
    siteTitle: 'Wat je hier vindt',
    site: {
      practiceIntro: 'Wat je hier vindt:',
      practice: [
        "twee jaar praktijk in het ombouwen van auto's en op roadtrips,",
        'onderzoek naar wetenschap, wetgeving en ervaringen van reizigers,',
        'tests van uitrusting in echte omstandigheden.',
      ],
      knowledge: (size: { concepts: string; testimonies: string } | null) =>
        `Met dit werk heb ik een kennisbank opgebouwd van ${size ? `meer dan ${size.concepts} concepten en ${size.testimonies} ervaringen` : 'honderden concepten en ervaringen'} over het ombouwen van auto's.`,
      aiIntro: 'Ik gebruik kunstmatige intelligentie op deze site om:',
      ai: [
        'al deze kennis te structureren in een grafendatabank (een databank die de concepten met elkaar verbindt),',
        "de kennis om te zetten in webpagina's, vertaald in 7 talen,",
        'geavanceerde zoekopdrachten uit te voeren via een RAG (Retrieval-Augmented Generation: AI-modellen voor uitgebreid zoeken),',
        'je een assistent te bieden, Léo, die op deze RAG steunt om je vragen te beantwoorden (zijn antwoorden spreken niet namens mij).',
      ],
      review:
        "Ik lees de pagina's één voor één na, in het Frans: een nagelezen pagina vermeldt dat, met de datum.",
    },
    contactTitle: 'Contact',
    contactText: 'Een vraag, een opmerking, een fout gezien? Schrijf me via het formulier.',
    followText: 'Om mijn tochten en het nieuws van de site te volgen:',
  },
  footer: {
    linksLabel: 'Informatie over de site',
    followTitle: 'Volg mij',
    followLabel: 'Volg Ma Voiture Aménagée',
    photoTerms: "Voorwaarden voor de foto's",
    legal: 'Juridische informatie',
    privacy: 'Privacy',
    cookies: 'Cookies beheren',
    copyright: (year: number) => `© ${year} Ma Voiture Aménagée`,
    amazonDisclosure: 'Als Amazon-partner verdien ik aan in aanmerking komende aankopen.',
    inFrench: ' (in het Frans)',
  },
  privacy: {
    page: {
      title: 'Privacy',
      description: 'Wat Mijn omgebouwde auto bewaart, waarom en hoe lang.',
      updated: 'Laatst bijgewerkt: 2 januari 2027',
      body: `
## In het kort

De site is te lezen zonder account, toont geen advertenties en laadt Google Analytics alleen met je toestemming. Hij meet zelf zijn bezoeken, anoniem, binnen het kader dat de CNIL vrijstelt van toestemming; je kunt dat onderaan deze pagina weigeren. Hij telt zijn bezoeken ook met PostHog: anoniem en zonder cookies, en alleen met je toestemming in detail (zie ‘De bezoekstatistieken’). De verwerkingsverantwoordelijke is de uitgever van de site.

## De vragen aan de assistent en de zoekopdrachten

Wanneer je een vraag stelt aan de assistent of een zoekopdracht doet, bewaart de site de tekst van de vraag en de gevonden artikelen, gedurende 12 maanden. Ze dienen om de vragen van de dag te tellen, de geschiedenis van je vragen bij te houden, de kwaliteit van de dienst te volgen, een audit uit te voeren bij een probleem en de artikelen te schrijven die ontbreken. Je IP-adres wordt nooit bewaard: zonder account is de vraag gekoppeld aan een vingerafdruk van je adres, die elke dag wordt vernieuwd en waarmee het niet terug te vinden is.

Elk antwoord wordt ook 12 maanden bewaard, met de vraag, zoals het werd opgesteld, voor je geschiedenis, de kwaliteit van de dienst en de audits. Het wordt nooit gepubliceerd of hergebruikt als bron van de site. Je ruimte toont de vragen die je ingelogd hebt gesteld.

De antwoorden worden geschreven door Gemini, het AI-model van Google, op Vertex AI, in de Europese Unie. Je vraag wordt eraan doorgegeven met fragmenten uit de artikelen, zonder de identificatie van je account; Google gebruikt ze niet om zijn modellen te trainen. Schrijf geen persoonsgegevens in je vragen.

Deze verwerking berust op het gerechtvaardigd belang van de uitgever om de vragen van bezoekers te beantwoorden en de dienst tegen misbruik te beschermen.

## De berichten aan de auteur

Als je via de pagina ‘Contact’ schrijft, bewaart de site het onderwerp, je bericht, je e-mailadres, je naam als je die opgeeft en de taal van de pagina gedurende 12 maanden, en wist ze daarna. Ze dienen alleen om je te antwoorden, met je toestemming, die je op elk moment kunt intrekken door op dezelfde manier te schrijven. Ze worden nooit voor reclame gebruikt, niet aan derden doorgegeven en niet aan de assistent gegeven.

## De accounts

Met een gratis account kun je meer vragen per dag stellen. Het wordt beheerd door Firebase Authentication, een dienst van Google, die je e-mailadres bewaart, je wachtwoord in een vorm waarmee het niet terug te vinden is of de koppeling met je Google-account, en de data van aanmaak en inloggen. Alleen op de inlogpagina stelt een script van Google (Google Identity Services) je voor om door te gaan met het Google-account van je browser; Google ontvangt dan het adres van je toestel, zoals bij elke pagina die het levert.

Zodra je bent ingelogd, plaatst de site een sessiecookie, \`__session\`, voor maximaal 14 dagen; ‘Uitloggen’ wist het. ‘Mijn account verwijderen’, op de pagina van je account, wist je account en de tekst van je antwoorden, haalt de identificatie ervan uit je vragen en je beoordelingen, en wist je opmerkingen.

## De beoordelingen

Beoordelingen en opmerkingen bestaan niet meer sinds december 2026. Wat al is gegeven, wordt 12 maanden na de datum gewist, of verliest je identificatie en de opmerking zodra je je account verwijdert. Ze zijn nooit op de site gepubliceerd.

## De keuze van de weergave

Het cookie \`theme\` onthoudt de lichte of donkere modus die je hebt gekozen, gedurende een jaar. Het dient alleen daarvoor. Het cookie \`language\` onthoudt een jaar lang de taal die je in de taalkeuze hebt gekozen; het dient alleen om de startpagina in die taal te openen. Het cookie \`annonces-fermees\` onthoudt de meldingen in de banner bovenaan de pagina's die je al hebt gezien, tot het einde van elke melding; het dient alleen om ze je niet meer te tonen. Het cookie \`ma-liste\` onthoudt een jaar lang wat je in ‘Mijn checklist’ hebt aangevinkt en gekozen, en de notities die je er hebt geschreven; het dient alleen om je lijst bij je volgende bezoek terug te geven, de site bewaart er geen kopie van, en ‘Wissen’ boven de lijst wist het.

Je antwoorden bij [Mijn inrichting nakijken](/nl/inrichting-nakijken), en hun datum, blijven in je browser (\`mva.layout-check\`): ze dienen alleen om je je resultaat terug te geven, de site ontvangt ze nooit, en ‘Opnieuw beginnen’, onderaan de pagina, wist ze.

## De trackers van de site

De site plaatst alleen trackers die vrijgesteld zijn van toestemming, elk voor één enkel doel:

- **Inloggen:** het cookie \`__session\`, alleen geplaatst wanneer je inlogt (zie ‘De accounts’).
- **Beveiliging:** de limiet op het aantal vragen en metingen per adres, en de technische logboeken van de server, bewaard van 6 tot 12 maanden.
- **Voorkeuren:** de cookies \`theme\`, \`language\`, \`annonces-fermees\` en \`ma-liste\`, en je keuze over de meting (\`mva.measure\`), je antwoorden (\`mva.layout-check\`), en twee markeringen zonder datum of kenmerk (\`mva.session\`, \`mva.revisit\`) die aangeven of je hier al eens was, zodat je browser pas vanaf het tweede bezoek aanbiedt de site te installeren.
- **Bezoekersmeting:** de identificaties \`mva.visitor\` en \`mva.visit\` (zie ‘De bezoekersmeting’).

Alleen met je toestemming: de cookies en de opslag van PostHog, en de cookies van Google Analytics (\`_ga\`, \`_ga_<id>\`), voor de bezoekstatistieken (zie ‘De bezoekstatistieken’). Zonder je toestemming bewaart PostHog in je browser alleen die keuze. Je keuze wordt 6 maanden in je browser bewaard (\`mva.consent\`) en daarna opnieuw gevraagd; met de link ‘Cookies beheren’, onderaan deze pagina, kun je ze op elk moment wijzigen.

## De applicatie voor ChatGPT

De applicatie Ma Voiture Aménagée in ChatGPT heeft haar eigen voorwaarden en haar eigen privacybeleid: [De applicatie Ma Voiture Aménagée in ChatGPT](/application-chatgpt).

## Je rechten

Je kunt inzage in je gegevens, rectificatie of wissing ervan vragen door te schrijven via de [contactpagina](/nl/contact), en een klacht indienen bij de CNIL (https://www.cnil.fr).

## De bezoekersmeting

De site telt zelf zijn bezoeken, om één reden: weten welke pagina's worden gelezen en tot hoever, om ze te verbeteren. Deze cijfers dienen nooit voor reclame, worden nooit aan derden doorgegeven of gekruist met een andere bron, en vormen geen enkel profiel: ze worden alleen als totalen gelezen.

Voor elke bekeken pagina stuurt je browser naar de site: het adres van de pagina, de vorige pagina van het bezoek, het domein van de site waar je vandaan komt (zonder het volledige adres van zijn pagina), de campagneparameters van het adres (\`utm_…\` en de korte code \`cf\` van een visitekaartje of een applicatie, dezelfde voor iedereen die hem gebruikt; de andere, zoals \`gclid\`, worden vóór het versturen verwijderd), het type toestel, de browserfamilie, een benaderde schermbreedte, de actieve leestijd, hoe ver je hebt gelezen, de gelezen delen van de pagina, de lijsten ‘Kits om je uit te rusten’ die werden getoond en op het scherm bleven, het openen van het menu van een product dat in de tekst wordt genoemd en de klikken op de links van de site, de producten en de lijsten. Geen enkele tekst die je schrijft wordt verstuurd, en je IP-adres wordt nooit bewaard: het dient, op het moment zelf, alleen om het aantal verzendingen te beperken.

Je browser bewaart een willekeurig gekozen identificatie, eigen aan deze site (\`mva.visitor\`, in zijn lokale opslag), gedurende maximaal 13 maanden vanaf het aanmaken, zonder ooit te worden verlengd, en een bezoekidentificatie (\`mva.visit\`) tot het sluiten van het tabblad of na 30 minuten zonder activiteit. Ingelogd of niet, je wordt op dezelfde manier geteld: de meting wordt nooit aan je account gekoppeld. De metingen worden maximaal 25 maanden bewaard en daarna gewist.

Je kunt de meting weigeren met de knop hieronder: je browser onthoudt die keuze (\`mva.measure\`) en verstuurt niets meer. Als je browser het signaal *Global Privacy Control* verstuurt, geldt dat als weigering, zonder verdere stappen.

## De bezoekstatistieken

Als je ‘Bezoekstatistieken’ accepteert (knop ‘Accepteren’, of ‘Kiezen’), activeert de site PostHog, een statistiekentool die in de Europese Unie wordt gehost en via het adres van de site wordt aangeroepen. Het legt de bekeken pagina's en het traject op de site vast, waaronder een opname van de navigatie (scrollen, klikken), om te begrijpen waar de pagina's je verliezen. Alles wat je schrijft wordt erin gemaskeerd. De hierboven beschreven metingen van de site worden er ook aan doorgegeven, zonder hun identificaties. Zonder je toestemming telt PostHog je bezoek alleen anoniem: het plaatst geen cookie, bewaart in je browser alleen je keuze, legt je surfgedrag niet vast en herkent je niet van de ene dag op de andere (het telt bezoekers met een hash die op zijn servers wordt berekend en elke dag wordt vernieuwd). Met of zonder deze toestemming ontvangt PostHog ook de technische fouten van de pagina's (de foutmelding, de pagina, de browser), om ze te verhelpen. Je kunt je toestemming intrekken met ‘Cookies beheren’, onderaan deze pagina, en de opname stopt meteen. De knop ‘Mijn bezoeken niet meten’ hierboven stopt ook deze anonieme telling, en het signaal *Global Privacy Control* geldt als weigering van beide.

Met dezelfde toestemming laadt de site ook Google Analytics, de statistiekentool van Google (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ierland), die hij zonder die toestemming nooit aanroept. Google Analytics ontvangt de bekeken pagina's, het scrollen, de klikken naar andere sites, waaronder de productlinks, de site waar je vandaan komt, het type apparaat en een geschatte locatie op basis van het IP-adres, dat het niet bewaart. Het plaatst de cookies \`_ga\` en \`_ga_<id>\`, die hoogstens 13 maanden blijven, en zijn gegevens worden 14 maanden bewaard. De site zet er geen Google-signalen en geen gepersonaliseerde advertenties aan: hij gebruikt het alleen om zijn bezoeken te tellen, met Search Console en Google Ads te weten waar ze vandaan komen, en zijn pagina's te verbeteren. Google kan deze gegevens in de Verenigde Staten verwerken, in het kader van het Data Privacy Framework tussen de Europese Unie en de Verenigde Staten. Trek je je toestemming in met ‘Cookies beheren’, dan stopt Google Analytics meteen en worden zijn cookies gewist; ook het signaal *Global Privacy Control* voorkomt dat het wordt geladen.

## Google AdSense

De site bereidt het tonen van advertenties voor en laadt daarvoor het script van Google AdSense (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ierland). Google ontvangt dan het IP-adres van je apparaat en het adres van de pagina, zoals bij elk bestand dat het levert. Voorlopig wordt er geen advertentie opgevraagd of getoond, en het script wordt niet geladen als je browser het signaal *Global Privacy Control* verstuurt. Vóór elke advertentie wordt je toestemming gevraagd.
`,
    },
    translationNotice: 'Vertaling ter informatie; de Franse versie is rechtsgeldig.',
    frenchVersion: 'De Franse versie lezen',
  },
  panorama: {
    open: '360-gradenfoto vergroten',
    close: '360-gradenfoto sluiten',
  },

  slideshow: {
    label: "Diavoorstelling van de foto's",
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Diavoorstelling sluiten',
    previous: 'Vorige foto',
    next: 'Volgende foto',
    page: 'De fiche van de foto bekijken',
  },

  consent: {
    title: 'Een koekje?',
    text: 'De site gebruikt cookies die nodig zijn voor de werking en, met je toestemming, bezoekstatistieken.',
    why: "Mijn omgebouwde auto wordt geschreven door een liefhebber, zonder reclame: zien welke pagina's je helpen en waar je afhaakt, maakt het mogelijk ze te verbeteren.",
    continueWithoutAccepting: 'Doorgaan zonder te accepteren',
    configure: 'Kiezen',
    accept: 'Accepteren',
    settingsTitle: 'Je voorkeuren',
    essentials: 'Essentieel',
    essentialsDescription:
      'Het inloggen op je account, de beveiliging en je voorkeuren. Altijd actief.',
    statistics: 'Bezoekstatistieken',
    statisticsDescription:
      "De gelezen pagina's en het traject op de site, vastgelegd door PostHog (Europese Unie) en Google Analytics (Google), zonder wat je schrijft.",
    cancel: 'Annuleren',
    validate: 'Bevestigen',
  },
  measure: {
    measured: 'Je bezoeken worden anoniem gemeten.',
    refused: 'Je bezoeken worden in deze browser niet gemeten.',
    privacySignal:
      'Je browser verstuurt het signaal Global Privacy Control: je bezoeken worden niet gemeten.',
    refuse: 'Mijn bezoeken niet meten',
    resume: 'Meting hervatten',
  },
  errors: {
    notFoundTitle: 'Pagina niet gevonden',
    notFoundText: 'Deze pagina bestaat niet, of niet meer. De gidsen wachten op je.',
    errorTitle: 'Er is een fout opgetreden',
    errorText: 'De site ondervindt een probleem. Probeer het zo meteen opnieuw.',
    retry: 'Opnieuw proberen',
    home: 'Terug naar de startpagina',
  },
  safetySign: {
    title: 'Veiligheid in een mini-camper',
    more: 'Meer weten',
    rules: {
      windows: 'Ramen altijd op een kier',
      engine: 'Motor uit',
      fire: 'Geen gas of vuur',
      heater: 'Geen extra verwarming',
      wood: 'Geen planken tijdens het rijden',
    },
  },
};
