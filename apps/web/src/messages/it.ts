/**
 * The texts that the visitors read, in Italian (DEC-299), in the shape of the French ones.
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
    name: 'La mia auto camperizzata',
    byline: 'par Ma Voiture Aménagée',
    locale: 'it-IT',
    shortName: 'La mia auto',
    devName: 'MVA Dev',
    localName: 'MVA Local',
    shareImageAlt:
      "SUV grigio camperizzato, portiere e portellone aperti su un sentiero erboso, letto e cuscini in vista, bosco d'autunno",
    homeTitle: "Camperizzare l'auto per dormirci | La mia auto camperizzata",
    titleTemplate: '%s | La mia auto camperizzata',
    description:
      "Camperizzare l'auto senza forare nulla, dormirci tranquillo e partire per un road trip in Francia: schede pratiche, dalla scelta del materasso alla prima notte.",
    author: 'Cédric',
  },
  slugs: {
    sheets: 'guide',
    about: 'chi-sono',
    architect: 'architetto-ia',
    services: 'servizi',
    partners: 'collaborare',
    contact: 'contatti',
    chat: 'chat-con-leo',
    privacy: 'privacy',
    gearList: 'la-mia-lista',
    layoutCheck: 'verificare-il-mio-allestimento',
    // DEC-303, DEC-318: the words of the sections of the whole site, `/it/conoscenze`.
    knowledge: 'conoscenze',
    roadtrips: 'road-trip',
    photos: 'foto',
    vehicles: 'auto',
    gear: 'attrezzatura',
  },
  languages: {
    label: 'Lingua del sito',
  },
  // GLIST-02, DEC-330: « Ma liste », and « Sauvegarder » on a sheet (GLIST-05).
  gearList: {
    title: 'La mia checklist',
    close: 'Chiudi la lista',
    intro:
      'Spunta ciò che hai già: il resto è da procurare. La tua checklist ti aspetta qui alla prossima visita.',
    unavailable: 'La checklist non è disponibile al momento. Riprova tra un istante.',
    count: (ready: number, total: number) => `Pronto: ${ready} su ${total}`,
    seeItem: (item: string) => `Vedi la guida: ${item}`,
    optionalTitle: 'Facoltativo',
    notesTitle: 'Note',
    notesPlaceholder: 'Una misura, un acquisto da fare, qualcosa da controllare…',
    wishListTitle: 'La mia lista Amazon',
    save: 'Salva',
    copied: 'Link copiato',
    memory:
      'La tua checklist resta un anno in un cookie del tuo browser, senza account. Le tue note non sono incluse nel link.',
    reset: 'Reimposta',
    resetQuestion: 'Cancellare le spunte e le note?',
    resetCancel: 'Annulla',
    received: 'Questo link contiene una checklist, e ne hai già una su questo dispositivo.',
    receivedReplace: 'Usa quella del link',
    receivedKeep: 'Tieni la mia',
  },
  // DEC-321: the banner of the announcements under the header.
  announcements: {
    close: "Chiudi l'avviso",
  },
  navigation: {
    label: 'Navigazione principale',
    home: 'Schede pratiche',
    guides: 'Guide pratiche',
    layoutCheck: 'Verificare il mio allestimento',
    vehicles: 'Auto da allestire',
    travels: 'Foto dei viaggi',
    chat: 'Crea la mia camperizzazione',
    roadtrips: 'Road trip',
    gear: 'I miei test di attrezzatura',
    about: 'Chi sono?',
    documents: 'Base di conoscenze',
    account: 'Area utente',
    signedIn: "Hai effettuato l'accesso",
    openMenu: 'Apri il menu di La mia auto camperizzata',
    darkMode: 'Modalità scura',
    closeMenu: 'Chiudi il menu',
    lightMode: 'Modalità chiara',
  },
  refusals: {
    READER_SIGN_IN_REQUIRED:
      'Hai usato le domande gratuite di oggi. Con un account gratuito ne hai di più.',
    READER_QUOTA_EXCEEDED: 'Hai usato tutte le domande di oggi. Torna domani, da mezzanotte.',
    CONVERSATION_CEILING_REACHED:
      "Oggi l'assistente ha risposto a molte domande e si riposa. Torna domani, da mezzanotte.",
    CONVERSATION_MODEL_QUOTA_EXCEEDED:
      "L'assistente è molto richiesto in questo momento. Riprova tra qualche minuto.",
    CONVERSATION_MODEL_UNAVAILABLE:
      "L'assistente non è riuscito a rispondere. Riprova tra un attimo.",
    CONVERSATION_ANSWER_REFUSED:
      "Questa risposta non rispetta le condizioni d'uso del sito. Ci scusiamo per il disagio: puoi riformulare la tua domanda.",
    VALIDATION_FAILED: 'La domanda deve contenere tra 2 e 2.000 caratteri.',
    QUESTION_PERSONAL_DATA:
      'La tua domanda contiene dati personali (indirizzo e-mail, telefono, indirizzo, nome…). Toglili, poi riformulala.',
    QUESTION_OFF_TOPIC:
      "L'assistente risponde solo alle domande sul viaggio e sulla notte in auto camperizzata. Riformula la tua domanda intorno alla tua auto.",
    other: 'Il servizio non risponde al momento. Riprova tra un attimo.',
    signIn: 'Accedi',
    signUp: 'Crea un account',
    articles: 'Leggi le guide',
  },
  assistant: {
    name: 'Léo',
  },
  home: {
    heading: 'Viaggia liberamente con la tua auto',
    definition: {
      start: "Un'",
      term: 'auto camperizzata',
      end: " è un'auto di tutti i giorni in cui si appoggia il necessario per dormire e viaggiare: un materasso, spesso su un ponte per sedili (un supporto che colma il vuoto dietro i sedili anteriori), e qualche borsa.",
      more: "Che sia un multispazio (un'auto alta come il Berlingo), una station wagon, un SUV o un'utilitaria, mantiene il suo uso quotidiano: non è né un van né un camper.",
    },
    definitionLink: 'Scoprire le auto camperizzate',
    author:
      "Per me il road trip è libertà, riconnessione con la natura e il piacere di prendersela con calma. Qui racconto i miei viaggi, l'attrezzatura che porto e quello che imparo lungo la strada.",
    authorLink: 'Il mio percorso e il mio modo di viaggiare',
    kits: {
      title: 'La mia filosofia del «No-kit»',
      intro:
        "Viaggio senza kit né cassone, per semplicità e per gusto del minimalismo: un materasso su un ponte per sedili e qualche borsa bastano per dormire in piano. In un'auto, un kit in commercio ha spesso tre difetti:",
      drawbacks: [
        {
          name: 'Il peso',
          text: 'più di 50 kg per un kit su quattro, da sollevare a ogni installazione.',
        },
        { name: 'Il prezzo', text: 'più di 1.000 € per un kit su due.' },
        {
          name: 'Il pericolo',
          text: 'alcuni kit non sono pieghevoli, mentre dovrebbero essere riposti in sicurezza nel bagagliaio durante la guida.',
        },
      ],
      choice:
        'Viaggiare senza kit è la scelta che consiglio per prima su questo sito: porta discrezione e molta semplicità in un road trip.',
      link: 'Valutare i cassoni',
    },
    sections: {
      title: "Inizia l'avventura!",
      sheetsTitle: (count: number) => `${count} schede pratiche, senza kit`,
      gearTitle: 'I miei test di attrezzatura',
      documentsTitle: 'La mia base di conoscenze',
      vehiclesTitle: (count: number) => `${count} auto da allestire`,
      roadtripsTitle: (count: number) => `${count} album di foto dei viaggi`,
      sheets: "Dormire, cucinare, avere luce, partire, nell'ordine del percorso.",
      vehicles: 'La lunghezza del letto e le dimensioni, modello per modello.',
      layoutCheck: 'Qualche domanda, e che cosa correggere.',
      roadtrips: 'I miei road trip, in immagini.',
      gear: 'Quello che porto davvero.',
      documents: 'Le lezioni e le testimonianze di viaggiatori.',
    },
  },
  articles: {
    metaTitle: "Guide pratiche per camperizzare l'auto",
    heading: (count: number) =>
      `Le ${count} schede pratiche indispensabili per camperizzare l'auto`,
    description:
      "Tutte le guide di La mia auto camperizzata, nate dall'esperienza: bivacco, letto, cucina, energia e organizzazione per dormire e viaggiare in auto.",
    intro: (count: number) =>
      `Camperizza la tua auto in ${count} schede, per dormirci tranquillo, cucinare, avere luce e partire per un road trip attraverso la Francia, senza cassone di allestimento.`,
    stages: 'Tappe del percorso',
    all: 'Tutto',
    empty: 'Nessun articolo per il momento.',
    pagination: 'Paginazione',
    previous: 'Pagina precedente',
    next: 'Pagina successiva',
    page: (page: number) => `Pagina ${page}`,
    stageTitle: (name: string) =>
      `Camperizzare l'auto: ${name.toLowerCase()} | La mia auto camperizzata`,
    stageDescription: (name: string) =>
      `La tappa « ${name} » del percorso di La mia auto camperizzata: le schede per dormire e viaggiare in auto camperizzata, senza forare nulla.`,
    stageHeading: (name: string) => `Camperizzare l'auto: ${name.toLowerCase()}`,
    stageIntro: (name: string, count: number) =>
      `${count} sched${count > 1 ? 'e' : 'a'} pratic${count > 1 ? 'he' : 'a'} per la tappa « ${name} »: dormire e viaggiare in auto camperizzata, senza forare nulla.`,
  },
  vehicles: {
    title: 'Auto camperizzabili per dormire, modello per modello',
    metaTitle: 'Auto camperizzata per dormire: quale modello scegliere?',
    description:
      'Lunghezza del letto, larghezza tra i passaruota, altezza interna e materasso per ogni modello: Dacia, Renault, Citroën, Peugeot, Volkswagen, Tesla…',
    intro: (count: number) =>
      `${count} modelli divisi per marca, ognuno con la lunghezza del suo letto, le sue dimensioni interne e un allestimento senza forare nulla.`,
    empty: 'Nessuna scheda veicolo per il momento.',
    back: 'Torna alle auto',
    brands: 'Marche',
    allBrands: 'Tutte',
    otherModels: 'Altri modelli',
    bedLength: (meters: string) => `Letto di ${meters} m`,
    bedRange: (shortest: string, longest: string) => `Letto da ${shortest} a ${longest} m`,
    seats: (count: number) => `${count} ${count === 1 ? 'posto' : 'posti'}`,
  },
  /** DEC-373: the table and the drawing of the sizes of a vehicle sheet. */
  vehicleSizes: {
    title: (name: string) => `Misure del letto, ${name}`,
    size: 'Misura',
    measure: 'Valore',
    setups: {
      banquette: 'Sedile posteriore abbattuto',
      pont: 'Sedile posteriore abbattuto e ponte tra i sedili',
      'place-avant': 'Sedile del passeggero abbassato, per una persona',
      'sieges-retires': 'Sedili rimossi',
      kit: 'Kit del costruttore',
    },
    range: (from: string, to: string) => `da ${from} a ${to}`,
    sizes: {
      bedLength: 'Lunghezza del letto',
      bedLengthFront: 'Lunghezza con il posto anteriore',
      footWidth: 'Larghezza ai piedi, tra i passaruota',
      headWidth: 'Larghezza alla testa',
      headroom: 'Altezza libera sopra il letto',
    },
    caution: 'letto su una tavola, un proiettile in caso d’urto: da non riprodurre',
    layouts: {
      title: 'Le configurazioni possibili',
      none: 'Nessuna configurazione è stata ancora verificata per questo veicolo.',
      names: {
        'deux-places-arriere': 'Due posti dietro',
        'une-place-arriere': 'Un posto dietro',
        'une-place-passager': 'Un posto, su tutta la lunghezza',
        'plancher-fourgonnette': 'Pianale nudo di un furgoncino',
      },
      kitName: (name: string, maker: string) => `Due posti dietro con il kit ${name} di ${maker}`,
      homemadeName: (maker: string) => `Due posti dietro con il cassone fai da te di ${maker}`,
      variantNames: {
        pack: 'Due posti dietro con kit',
        'sieges-retires': 'Due posti dietro, sedili rimossi',
      },
      texts: {
        'deux-places-arriere':
          'Tutto il divanetto è abbattuto; il materasso va dallo schienale dei sedili anteriori al portellone, su un ponte tra i sedili.',
        'une-place-arriere': 'La parte grande del divanetto è abbattuta; l’altra resta alzata.',
        'une-place-passager':
          'Il sedile del passeggero è abbassato; il materasso va dal cruscotto al portellone.',
        'plancher-fourgonnette':
          'Il materasso si posa sul piano di carico, dietro i sedili anteriori.',
        pack: 'Il letto si apre da un cassone posato nel bagagliaio: è più alto, quindi più vicino al soffitto.',
        caisson:
          'Il letto poggia su un cassone che si ripiega nel bagagliaio, con il divanetto rialzato, prima di viaggiare.',
        'sieges-retires':
          'Il materasso si posa sul pianale, al posto dei sedili posteriori rimossi.',
      },
      /** DEC-422: what each kind of bed is good for, the same on every car. */
      advantages: {
        onePerson: ['Usi il divanetto posteriore per sederti dietro'],
        twoPeople: [
          'Si dorme in due, o hai un letto grande tutto per te',
          'Se viaggi in solitaria, riponi tutte le tue cose lungo un lato del letto',
        ],
        kit: ['Una soluzione chiavi in mano', 'Comfort e spazio per riporre'],
        homemade: ['Un letto su misura, da costruire da te'],
      },
      budget: (amount: string) => `Budget: circa ${amount}`,
      budgetCovers: {
        'pont-1': 'Un ponte tra i sedili e un materasso',
        'pont-2': 'Un ponte tra i sedili e due materassi singoli',
        'matelas-1': 'Un materasso singolo',
        'matelas-2': 'Due materassi singoli',
        kit: 'Il kit con il suo materasso',
        'kit-maison': 'Il legno, la ferramenta e il materasso',
      },
      /** DEC-429: the beds that were studied and set aside. */
      discouraged: {
        title: 'Configurazioni non consigliate',
        rear: 'Dietro, per una o due persone',
        open: 'Perché?',
        ceiling: {
          short: (size: string) => `Tetto troppo basso: ${size} sopra il materasso`,
          why: (size: string, least: string) =>
            `Servono almeno ${least} tra il materasso e il tetto per girarsi e sistemarsi. Qui, con un materasso sottile di 5 cm, restano ${size}.`,
        },
        seat: {
          short: (weight: string) => `Sedile del passeggero limitato a ${weight}`,
          why: (weight: string) =>
            `Secondo il manuale, lo schienale del sedile del passeggero, ribaltato in avanti, regge al massimo ${weight}: meno del peso di un adulto. Sdraiarcisi sopra può danneggiare l’auto.`,
        },
        length: {
          short: (size: string) => `Letto troppo corto: ${size}`,
          why: (size: string, least: string) =>
            `Servono almeno ${least} per sdraiarsi, anche rannicchiati. Qui il letto misura ${size}.`,
        },
        /** DEC-445: a mattress for one on a bench that only folds whole. */
        bench: {
          short: 'Divano in un solo pezzo',
          why: 'Il divano posteriore si ribalta in un solo pezzo. Un materasso da un posto ne copre solo una parte: il resto, senza protezione, rischia di rovinarsi sotto il peso delle tue cose.',
        },
        seeOthers: 'Le configurazioni mostrate più in alto sono più adatte.',
        noOther:
          'Non consigliamo nessun letto in quest’auto. Sdraiati dentro per farti la tua idea.',
      },
      weight: (kilograms: number) => `${kilograms} kg`,
      atMost: (kilograms: number) => `al massimo ${kilograms} kg`,
      tallest: (size: string) => `Statura max: ${size}`,
      anySize: 'Tutte le stature',
      about: size => `circa ${size}`,
      estimated: 'Stima, da verificare nella tua auto',
      idea: {
        label: 'Un’idea da provare',
        two: 'Due posti dietro, da costruire da te',
        one: 'Un posto, su tutta la lunghezza, da costruire da te',
        text: 'Un kit in più elementi, su misura per te, che si ripone interamente nel bagagliaio, con il divano posteriore rialzato, prima di rimettersi in viaggio.',
      },
      allViews: 'Le viste del letto',
      criteria: {
        length: 'Lunghezza del materasso',
        headWidth: 'Larghezza del materasso alle spalle',
        footWidth: 'Larghezza del materasso ai piedi',
        width: 'Larghezza del materasso',
        headroom: 'Altezza sopra il letto',
        bench: 'Divanetto',
        seat: 'Sedile del passeggero',
        bootDepth: 'Profondità del bagagliaio, divanetto alzato',
      },
      notes: { monobloc: 'in un solo pezzo', option: 'in due parti, come optional' },
      sizesTitle: 'Misure',
      warnings: {
        driver:
          'Il sedile del conducente deve restare sempre libero. Se è avanzato o inclinato in avanti, deve poter tornare in posizione di guida in pochi secondi, senza essere bloccato dall’allestimento.',
        stowing:
          'Ogni kit deve essere riposto e fissato nel bagagliaio prima di rimettersi in viaggio.',
        sizes:
          'Le dimensioni possono variare da un allestimento all’altro o contenere errori. Verifica sempre le misure dell’auto prima dell’acquisto.',
      },
      only: (names: string) => `solo ${names}`,
      atLeast: (size: string) => `servono ${size}`,
      criterion: (name: string, text: string) => `${name}: ${text}`,
      split: 'in due parti',
      flat: 'si mette in piano',
      open: 'Vedi le misure del materasso',
      close: 'Chiudi',
      views: {
        volume: 'In volume',
        top: 'Vista dall’alto',
        side: 'Vista laterale',
      },
      words: {
        front: 'davanti',
        tailgate: 'portellone',
        bridge: 'ponte tra i sedili',
        box: 'cassone',
        length: 'lunghezza del materasso',
        width: 'larghezza',
        height: 'altezza',
      },
    },
    sourcesLabel: (count: number) => (count === 1 ? 'Fonte: ' : 'Fonti: '),
    /** DEC-446: over the link toward « Vérifier mon aménagement ». */
    checkText: 'La tua auto è già allestita? Bastano poche domande per vedere che cosa correggere.',
    measureTitle: 'Misura la tua auto in 2 minuti',
    measureIntro:
      'Due auto dello stesso modello possono essere diverse. Prima di comprare un materasso:',
    measureSteps: [
      'Abbatti il divano posteriore e sdraiati dentro con il portellone chiuso: è la prova migliore.',
      'Lunghezza: dal portellone chiuso al retro dei sedili anteriori, spostati tutti in avanti.',
      'Lunghezza sul lato passeggero: dal portellone chiuso al cruscotto, con il sedile del passeggero abbassato.',
      'Larghezza: tra i passaruota, nel punto più stretto.',
      'Altezza: dallo schienale abbattuto al tetto, meno lo spessore del materasso.',
    ],
  },
  article: {
    updated: (date: string) => `Aggiornato il ${date}`,
    summary: 'In breve',
    signedBy: (author: string) => `— ${author}`,
    testimonySource: 'Fonte',
    caution: (subject: string) => `⚠ Da non imitare: ${subject}`,
    moreTestimonies: 'Vedi altre testimonianze',
    enlarge: 'Ingrandisci la foto',
    playVideo: (title: string) => `Guarda il video: ${title}`,
    // VIDEO-06, DEC-359: under a video not to reproduce, toward the sheet of its risk.
    videoUpcoming: (publishedAt: string) =>
      `Video online il ${new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(publishedAt))} UTC`,
    videoCaution: (subject: string) => `⚠ Da non imitare: la scheda su ${subject} spiega perché`,
    gear: 'Kit per attrezzarsi',
    nextSheetTitle: 'Passa alla scheda successiva',
    seeOuting: 'Vedi l’uscita',
    nextTitle: 'Continua a leggere',
    back: 'Torna alle schede pratiche',
    // DEC-253: the signature under the date of a sheet, beside the photo of the author: « Cédric, concepteur de… ».
    signature: 'progettista di auto camperizzate',
  },
  conversation: {
    title: 'Applicazione al tuo progetto',
    label: 'Il tuo messaggio',
    askChip: (question: string) => `Chiedi a Léo: ${question}`,
    retrying: 'Léo è molto richiesto: nuovo tentativo…',
    send: 'Invia',
    over: 'Questa conversazione ha raggiunto il limite di messaggi.',
    restart: 'Nuova conversazione',
  },
  leo: {
    launch: 'Chiedi a Léo',
    title: 'Léo, assistente IA',
    hello: 'Ciao, sono Léo, l’IA di Ma Voiture Aménagée.',
    question: 'Qual è la tua domanda?',
    close: 'Chiudi la conversazione',
  },
  chatPage: {
    title: 'Crea la mia camperizzazione',
    description:
      "Fai la tua domanda a Léo, l'IA di La mia auto camperizzata: dormire, cucinare, avere luce e partire per un road trip in auto camperizzata.",
    opener:
      'Fai la tua domanda sulla camperizzazione della tua auto: dormire, cucinare, avere luce, lavarsi o partire per un road trip. Le risposte si basano sulle schede e sulle testimonianze del sito, e a volte ti verrà chiesta una precisazione, per un consiglio adatto al tuo viaggio. Qual è la tua domanda?',
    openerReply: 'Come dormire in auto?',
  },
  chat: {
    send: "Chiedi all'IA",
    steps: [
      'Ricerca nella base di conoscenze …',
      'Selezione delle fonti …',
      'Stesura della risposta …',
    ],
    headerPlaceholder: 'Chiedi a Léo…',
    searchPlaceholder: 'Cerca',
    close: 'Chiudi',
  },
  safety: {
    title: (count: number) => `Sicurezza (${count})`,
    plain: 'Sicurezza',
    more: 'per saperne di più',
  },
  answerDetails: {
    sources: (count: number) => `Fonti (${count})`,
    close: 'Chiudi',
    readMore: (count: number) => `Leggi anche (${count})`,
    testimonies: 'Testimonianze',
    source: 'Fonte',
    raw: 'Dati grezzi',
    rawLoading: 'Lettura della base di conoscenze…',
    rawRefused: "I dati grezzi sono riservati all'amministratore connesso.",
    rawQuestion: 'Domanda',
    anchors: 'Ancore',
    edges: 'Relazioni percorse',
    chapters: 'Capitoli riordinati',
    communities: 'Comunità',
    copy: 'Copia il JSON',
    copied: 'JSON copiato',
    json: 'JSON completo',
    sourcesTitle: 'Fonti',
  },
  answerActions: {
    copy: 'Copia',
    copied: 'Copiato',
    share: 'Condividi',
  },
  answerNotice: {
    notice: (size: string | null) =>
      `Risposta generata da Léo, IA addestrata e specializzata nella camperizzazione delle auto${size ? ` (${size})` : ''}. Fanno fede i testi ufficiali, l'assicuratore e il manuale del costruttore.`,
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} concetti, ${testimonies} esperienze e ${relations} relazioni`,
    reply: (reply: string) => `Rispondi « ${reply} »`,
  },
  stickyField: {
    send: 'Invia',
    thinking: 'Léo prepara la sua risposta…',
    assistant: 'Léo, IA',
    specialty: 'specializzata nella camperizzazione delle auto',
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} concetti · ${testimonies} testimonianze · ${relations} relazioni`,
  },
  /** METH-01 to METH-04, DEC-375: « Sources et méthode », how each page is made. */
  method: {
    sentence: (page: MethodPageKind, counts: MethodCounts) =>
      methodSentence(
        'it-IT',
        {
          sheet: 'Questa guida si basa',
          lesson: 'Questa lezione si basa',
          page: 'Questa pagina si basa',
        }[page],
        [
          counted(
            counts.notions,
            'su un concetto della base di conoscenze di Cédric',
            n => `su ${n} concetti della base di conoscenze di Cédric`,
          ),
          counted(
            counts.experiences,
            'su una delle sue esperienze',
            n => `su ${n} delle sue esperienze`,
          ),
          counted(
            counts.testimonies,
            'su una testimonianza di viaggiatori',
            n => `su ${n} testimonianze di viaggiatori`,
          ),
          counted(
            counts.measures,
            'su una misura rilevata da lui',
            n => `su ${n} misure rilevate da lui`,
          ),
        ],
        counted(
          counts.sources,
          'con il supporto di una fonte',
          n => `con il supporto di ${n} fonti`,
        ),
      ),
    written: "Il testo è scritto con l'IA, solo a partire da questa base",
    link: 'come è fatto il sito',
    reviewedBy: 'Versione francese riletta da',
    reviewedOn: (date: string) => `il ${date}`,
    panel: 'Metodo utilizzato',
    // METH-03: over the list of the notions of the panel.
    panelIntro: (count: number) =>
      `Questa pagina è stata scritta a partire da ${count > 1 ? `${count} concetti inseriti` : 'un concetto inserito'} dall’autore nella base di conoscenze:`,
    allNotions: (count: number) => `Vedi tutti i ${count} concetti`,
    askNotion: (name: string) => `Che cosa sa la base su «${name}»?`,
  },
  articleNotice: {
    title: 'Scritto da un appassionato',
    text: "Le regole citate valgono in Francia. Fanno fede i testi ufficiali, l'assicuratore e il manuale del costruttore, e ognuno resta responsabile delle proprie scelte.",
    translated: 'Tradotto dal francese, può contenere errori.',
  },
  // SEO-10, DEC-376: the words of the Markdown version of a page.
  markdown: {
    address: 'Pagina: ',
    reviewed: (author: string, date: string) => `Riletta da ${author} il ${date}`,
    author: (author: string) => `Autore: ${author}, progettista di auto camperizzate`,
    scope:
      "Ambito: auto e multispazio, nella Francia metropolitana; un allestimento semplicemente appoggiato, senza fissare nulla nell'auto («No-kit»)",
    // DEC-390: the rules of the safety sign and the philosophy of the site, the same in every file.
    safetyIntro: "Queste regole valgono per tutte le pagine del sito, qualunque sia l'argomento.",
    safetyReasons: {
      windows:
        "circa 1,5 cm è un minimo, anche con la pioggia o con il grande freddo; a finestrini chiusi l'aria non si rinnova più, e CO2 e umidità si accumulano.",
      engine:
        "dormire a motore acceso espone a un'intossicazione mortale da monossido di carbonio, soprattutto quando la neve ostruisce il tubo di scarico.",
      fire: "in auto, un fornello o una fiamma espone all'incendio e al monossido di carbonio, un gas invisibile e inodore; il fornello si accende solo fuori.",
      heater:
        "una stufa a gas, a petrolio o a fiamma nell'abitacolo espone allo stesso gas; un sacco a pelo per il grande freddo e una borsa dell'acqua calda tengono caldo senza questo rischio.",
      wood: "un'asse può reggere il letto da fermi; prima di guidare, si ripone ben bloccata nel bagagliaio, con lo schienale posteriore rialzato. Lasciata nell'abitacolo, in un urto non si piega e diventa un proiettile, anche se ben fissata; un ponte per sedili semirigido e borse morbide la sostituiscono.",
    },
    safetySources: 'Alcune fonti (in francese, inglese e tedesco):',
    philosophyTitle: 'La filosofia del sito: il «No-kit»',
    philosophyIntro:
      "Ma Voiture Aménagée aiuta a dormire e a viaggiare nell'auto di tutti i giorni (utilitaria, station wagon, SUV, multispazio), nella Francia metropolitana. I suoi consigli si leggono in questo contesto.",
    philosophy: [
      "Niente di fissato: né viti, né fori, né colla; l'allestimento si appoggia, e l'auto si svuota e torna alla configurazione di fabbrica in meno di 15 minuti.",
      'Pronta a partire: prima di mettersi in viaggio, il letto si ripone, e materasso, ponte per sedili e borse vengono bloccati o legati con cinghie.',
      "Una zona grigia evitata: in Francia, una trasformazione rilevante del veicolo richiede una nuova omologazione (Codice della strada francese, articolo R321-16: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006841763); un allestimento appoggiato, senza nulla di fissato, la evita, e l'assicuratore conferma che cosa copre.",
      'Poca attrezzatura: un materasso, un ponte per sedili, gli oscuranti e borse morbide bastano per cominciare.',
      "Esperienza e fonti: i road trip dell'autore, testimonianze attribuite ai loro autori e misure con la loro fonte; il sito ispira, e ognuno resta libero di scegliere.",
    ],
    product: 'Prodotto: ',
    photo: 'Foto: ',
    panorama: 'Foto a 360 gradi: ',
    context: 'Contesto della base di conoscenze',
    contextIntro: 'Che cosa sa ancora la base di conoscenze del sito su questo tema.',
    lexicon: 'Glossario',
    further: 'Per approfondire',
    previous: 'Pagina precedente: ',
    next: 'Pagina successiva: ',
    questions: "Domande da fare a Léo, l'assistente del sito: ",
    languages: 'In altre lingue: ',
    label: (text: string) => `${text}: `,
  },
  legalNotice: {
    title: 'Informazioni normative fornite a titolo indicativo',
    text: "valgono per la Francia e possono essere inesatte o superate; fanno fede il testo ufficiale, il comune, l'assicuratore o il manuale del costruttore, e questo sito, scritto da un privato, non è una fonte giuridica.",
  },
  documents: {
    title: 'Base di conoscenze',
    metaTitle: "Base di conoscenze dell'auto camperizzata",
    description:
      "Le nozioni dell'auto camperizzata, una per pagina, con le testimonianze dei viaggiatori. Ogni documento rimanda alla sua scheda pratica.",
    pageTitle: (page: number) => `Base di conoscenze, pagina ${page}`,
    pageDescription: (page: number) =>
      `Pagina ${page} della base di conoscenze dell'auto camperizzata: le nozioni, una per pagina, con le testimonianze dei viaggiatori.`,
    searchLabel: 'Cerca nella base di conoscenze',
    searchPlaceholder: "Una nozione, un'attrezzatura, un luogo…",
    searchButton: 'Cerca',
    resultsTitle: (query: string) => `Ricerca: « ${query} »`,
    count: (count: number) =>
      count === 0 ? 'Nessun documento corrisponde.' : `${count} risultat${count > 1 ? 'i' : 'o'}.`,
    noResult: 'Nessun risultato nella base: fai piuttosto la domanda a Léo.',
    all: 'Tutta la base',
    empty: 'La base di conoscenze arriva presto.',
    testimonies: (count: number) => `${count} testimonianz${count > 1 ? 'e' : 'a'}`,
    sheet: 'Scheda pratica',
    testimoniesTitle: 'Testimonianze',
    related: 'Nozioni collegate',
    products: "L'attrezzatura",
    kindTitle: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const title = {
        lecon: "Le lezioni dell'auto camperizzata",
        temoignages: 'Le testimonianze dei viaggiatori in auto camperizzata',
        vecus: "Le esperienze dell'autore in auto camperizzata",
        video: "I video dell'auto camperizzata",
      }[kind];
      return page > 1 ? `${title}, pagina ${page}` : title;
    },
    kindDescription: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const description = {
        lecon:
          "Le lezioni della base di conoscenze: ogni nozione dell'auto camperizzata spiegata, con la sua scheda pratica.",
        temoignages:
          'Le testimonianze dei viaggiatori in auto camperizzata, raccolte per tema: cosa fanno, cosa li distingue, cosa consigliano.',
        vecus:
          "Le esperienze dell'autore in auto camperizzata, raccolte per tema, così come le ha raccontate.",
        video:
          "I video dell'autore, i suoi test in auto camperizzata, ciascuno con la sua trascrizione.",
      }[kind];
      return page > 1 ? `Pagina ${page}. ${description}` : description;
    },
    fiche: 'Approfondisce la scheda:',
    sheetTitle: 'La scheda completa',
    themeLink: (name: string, count: number) => `${name} (${count})`,
    experiencesTitle: "Le esperienze dell'autore",
    // VIDEO-04, DEC-359: the title of the transcript of the page of a video.
    transcriptTitle: 'La trascrizione del video',
    back: 'Torna alle lezioni',
  },
  product: {
    see: (shop: string) => `Vedi su ${shop}`,
    partner: 'Link di affiliazione, può generare una commissione',
    // DEC-454: the gear that the author takes today, and the link to his road trips.
    current: 'Attualmente in uso nei miei road trip',
    seeOutings: 'Vedi le mie uscite',
  },
  gear: {
    title: 'I miei test di attrezzatura per partire in road trip',
    metaTitle: 'Attrezzatura per auto camperizzata',
    metaDescription:
      "L'attrezzatura che porto per dormire e viaggiare in auto, divisa per esigenza: letto, tende, ordine, elettricità, acqua calda, igiene e luce.",
    // SHOW-12, DEC-339: the page of the test of a product.
    testTitle: 'Il test',
    testInProgress: 'Il test di questo prodotto è in fase di stesura.',
    back: 'Torna ai miei test',
    productTitle: (name: string) => `${name}, il test`,
    productDescription: (name: string) =>
      `Il test di ${name}, attrezzatura portata in road trip dall'autore del sito.`,
  },
  account: {
    answersTitle: 'Le mie domande',
    answerDate: (date: string) => `Posta il ${date}`,
    noAnswer: 'Nessuna domanda per ora.',
    signInTitle: 'Bentornato',
    signUpTitle: 'Crea il tuo account',
    gain: (limit: number) => `Con un account gratuito: ${limit} domande al giorno all'assistente.`,
    gainUnknown: "Con un account gratuito, fai più domande all'assistente.",
    modes: 'Scelta',
    signIn: 'Accedi',
    signUp: 'Crea un account',
    google: 'Continua con Google',
    or: 'o con il tuo indirizzo e-mail',
    email: 'Indirizzo e-mail',
    password: 'Password',
    passwordHint: 'Almeno 8 caratteri.',
    forgotten: 'Password dimenticata?',
    withoutAccount: 'Continua senza account',
    waiting: {
      google: 'Accesso con Google…',
      password: 'Verifica del tuo indirizzo…',
      session: 'Apertura della tua sessione…',
      done: "Hai effettuato l'accesso",
    },
    slow: "L'accesso richiede più tempo del previsto.",
    retry: 'Riprova',
    cancel: 'Annulla',
    noGoogleAccount:
      "L'accesso con Google non è stato completato: non è stato scelto nessun account. Puoi riprovare.",
    resetSent:
      "Se esiste un account per questo indirizzo, è appena partita un'e-mail per scegliere una nuova password.",
    resetNeedsEmail: 'Scrivi prima il tuo indirizzo e-mail.',
    verificationSent:
      "È appena partita un'e-mail di verifica. Apri il link che contiene per usufruire di tutte le tue domande.",
    errors: {
      'auth/invalid-credential': 'Indirizzo o password errati.',
      'auth/wrong-password': 'Indirizzo o password errati.',
      'auth/user-not-found': 'Indirizzo o password errati.',
      'auth/email-already-in-use': 'Esiste già un account per questo indirizzo: accedi.',
      'auth/weak-password': 'Scegli una password di almeno 8 caratteri.',
      'auth/invalid-email': 'Questo indirizzo e-mail non è valido.',
      'auth/too-many-requests': 'Troppi tentativi. Riprova tra qualche minuto.',
      'auth/network-request-failed': 'La connessione non è riuscita. Controlla la tua rete.',
      READER_EMAIL_DOMAIN_BLOCKED:
        'Gli indirizzi e-mail usa e getta non sono accettati. Usa il tuo indirizzo abituale.',
      READER_SESSION_INVALID: 'La sessione è scaduta. Ricomincia.',
      other: 'La connessione non è riuscita. Riprova tra un attimo.',
    },
    title: 'Il mio account',
    signedInAs: 'Connesso con',
    verified: 'Indirizzo verificato',
    unverified:
      "Indirizzo non ancora verificato: apri il link dell'e-mail di verifica. Non l'hai ricevuta? Esci e poi accedi di nuovo, partirà una nuova e-mail.",
    questionsLeft: (remaining: number, limit: number) =>
      `Domande all'assistente oggi: ${remaining} su ${limit}.`,
    signOut: 'Esci',
    deleteTitle: 'Elimina il mio account',
    deleteText: (email: string) =>
      `Il tuo account ${email} sarà eliminato, e il suo identificativo tolto dalle tue domande. Per confermare, scrivi il tuo indirizzo e-mail.`,
    deleteConfirm: 'Elimina definitivamente',
    deleteMismatch: "L'indirizzo non corrisponde a quello dell'account.",
  },
  about: {
    title: 'Chi sono?',
    metaDescription:
      'La mia auto camperizzata è un blog personale: il mio modo di viaggiare e dormire in auto, le mie scelte e la mia filosofia del road trip.',
    photoAlt: 'Cédric, sul bordo di una scogliera al tramonto',
    intro:
      'Mi chiamo Cédric. Ingegnere del software, parto spesso in auto camperizzata nel sud della Francia, in montagna, al mare o in campagna.',
    blogTitle: 'Un blog personale',
    blogText:
      'La mia auto camperizzata è un blog personale. Ci racconto il mio modo di viaggiare e dormire in auto, così come lo vivo sulla strada. Quello che scrivo impegna solo me: sono le mie esperienze, non delle regole.',
    philosophyTitle: 'La mia filosofia del road trip',
    philosophyText:
      "La mia filosofia del road trip sta in poche parole: il « No-kit », il minimalismo, la discrezione e il rispetto della natura. Porto poco, non fisso nulla nell'auto, resto discreto dove dormo e lascio ogni posto come l'ho trovato.",
    choiceTitle: 'Le mie scelte, non delle regole.',
    choiceText:
      'Non viaggio né con una tenda da tetto, né con un box di allestimento: per semplicità e per gusto del minimalismo, e per la tranquillità di non ingombrarmi. È una mia scelta. Ognuno viaggia come preferisce, e queste soluzioni forse sono quelle giuste per te.',
    siteTitle: 'Cosa troverai qui',
    site: {
      practiceIntro: 'Quello che troverai qui:',
      practice: [
        'due anni di pratica nel camperizzare auto e nei road trip,',
        'ricerche sulla scienza, sulla legge e sulle esperienze dei viaggiatori,',
        "test dell'attrezzatura svolti in condizioni reali.",
      ],
      knowledge: (size: { concepts: string; testimonies: string } | null) =>
        `Questo lavoro mi ha permesso di costruire una base di conoscenze di ${size ? `oltre ${size.concepts} concetti e ${size.testimonies} esperienze` : 'diverse centinaia di concetti ed esperienze'} sulla camperizzazione delle auto.`,
      aiIntro: "Uso l'intelligenza artificiale su questo sito per:",
      ai: [
        'strutturare tutta questa conoscenza in un database a grafo (una base che collega i concetti tra loro),',
        'trasformare la conoscenza in pagine web, tradotte in 7 lingue,',
        'fare ricerche avanzate tramite un RAG (Retrieval-Augmented Generation: modelli di IA dedicati alla ricerca aumentata),',
        'offrirti un assistente, Léo, che si basa su questo RAG per rispondere alle tue domande (le sue risposte non parlano a mio nome).',
      ],
      review:
        'Rileggo le pagine una a una, in francese: una pagina riletta lo dice, con la data della rilettura.',
    },
    contactTitle: 'Contattami',
    contactText: 'Una domanda, un commento, un errore trovato? Scrivimi con il modulo.',
    followText: 'Per seguire le mie uscite e le novità del sito:',
  },
  footer: {
    linksLabel: 'Informazioni sul sito',
    followTitle: 'Seguimi',
    followLabel: 'Segui Ma Voiture Aménagée',
    photoTerms: 'Condizioni delle foto',
    legal: 'Note legali',
    privacy: 'Privacy',
    cookies: 'Gestisci i cookie',
    copyright: (year: number) => `© ${year} Ma Voiture Aménagée`,
    amazonDisclosure: 'In qualità di Affiliato Amazon, ricevo un guadagno dagli acquisti idonei.',
    inFrench: ' (in francese)',
  },
  privacy: {
    page: {
      title: 'Privacy',
      description: 'Cosa conserva La mia auto camperizzata, perché e per quanto tempo.',
      updated: 'Ultimo aggiornamento: 2 gennaio 2027',
      body: `
## In breve

Il sito si legge senza account, non mostra pubblicità e carica Google Analytics solo con il tuo consenso. Misura da sé le proprie visite, in modo anonimo, nel quadro che la CNIL esenta dal consenso; puoi rifiutarla in fondo a questa pagina. Conta anche le visite con PostHog: in modo anonimo e senza cookie, e, solo con il tuo consenso, nel dettaglio (vedi « Le statistiche delle visite »). Il titolare del trattamento è l'editore del sito.

## Le domande all'assistente e le ricerche

Quando fai una domanda all'assistente o una ricerca, il sito conserva il testo della domanda e gli articoli trovati, per 12 mesi. Servono a contare le domande della giornata, a conservare la cronologia delle tue domande, a seguire la qualità del servizio, a svolgere un audit in caso di problemi e a scrivere gli articoli che mancano. Il tuo indirizzo IP non viene mai conservato: senza account, la domanda è legata a un'impronta del tuo indirizzo, rinnovata ogni giorno, che non permette di risalirvi.

Ogni risposta è anch'essa conservata 12 mesi, con la domanda, così come è stata redatta, per la tua cronologia, la qualità del servizio e gli audit. Non viene mai pubblicata né riutilizzata come fonte del sito. La tua area elenca le domande poste da connesso.

Le risposte sono redatte da Gemini, il modello di intelligenza artificiale di Google, su Vertex AI, nell'Unione europea. La tua domanda gli viene trasmessa con estratti degli articoli, senza l'identificativo del tuo account; Google non la usa per addestrare i suoi modelli. Non scrivere alcun dato personale nelle tue domande.

Questo trattamento si basa sul legittimo interesse dell'editore a rispondere alle domande dei visitatori e a proteggere il servizio dagli abusi.

## I messaggi all'autore

Quando scrivi tramite la pagina «Contatti», il sito conserva l'oggetto, il tuo messaggio, il tuo indirizzo e-mail, il tuo nome se lo indichi e la lingua della pagina, per 12 mesi, poi li cancella. Servono solo a risponderti, con il tuo consenso, che puoi revocare in qualsiasi momento scrivendo allo stesso modo. Non sono mai usati per la pubblicità, né trasmessi a terzi, né forniti all'assistente.

## Gli account

Un account gratuito permette di fare più domande al giorno. È gestito da Firebase Authentication, un servizio di Google, che conserva il tuo indirizzo e-mail, la tua password in una forma che non permette di ricostruirla o il collegamento con il tuo account Google, e le date di creazione e di accesso. Solo nella pagina di accesso, uno script di Google (Google Identity Services) ti propone di continuare con l'account Google del tuo browser; Google riceve allora l'indirizzo del tuo dispositivo, come per qualsiasi pagina che fornisce.

Una volta connesso, il sito deposita un cookie di sessione, \`__session\`, per 14 giorni al massimo; « Esci » lo cancella. « Elimina il mio account », nella pagina del tuo account, cancella il tuo account e il testo delle tue risposte, toglie il suo identificativo dalle tue domande e dalle tue valutazioni, e cancella i tuoi commenti.

## Le valutazioni

Le valutazioni e i commenti non esistono più da dicembre 2026. Quelli già lasciati si cancellano 12 mesi dopo la loro data, oppure perdono il tuo identificativo e il loro commento appena elimini il tuo account. Non sono mai stati pubblicati sul sito.

## La scelta dell'aspetto

Il cookie \`theme\` conserva la modalità chiara o scura che hai scelto, per un anno. Serve solo a questo. Il cookie \`language\` conserva per un anno la lingua che hai scelto nel selettore delle lingue; serve solo ad aprire la home page in quella lingua. Il cookie \`annonces-fermees\` conserva gli avvisi del banner in cima alle pagine che hai già visto, fino alla fine di ciascuno; serve solo a non mostrarteli più. Il cookie \`ma-liste\` conserva per un anno ciò che hai spuntato e scelto in «La mia checklist» e le note che vi hai scritto; serve solo a ridarti la tua lista alla visita successiva, il sito non ne conserva alcuna copia e «Reimposta», sopra la lista, lo cancella.

Le tue risposte a [Verificare il mio allestimento](/it/verificare-il-mio-allestimento), e la loro data, restano nel tuo browser (\`mva.layout-check\`): servono solo a restituirti il tuo risultato, il sito non le riceve mai, e «Ricominciare», in fondo alla pagina, le cancella.

## I traccianti del sito

Il sito deposita solo traccianti esenti dal consenso, ciascuno per un solo scopo:

- **Accesso:** il cookie \`__session\`, depositato solo quando accedi (vedi « Gli account »).
- **Sicurezza:** il limite del numero di domande e di misurazioni per indirizzo, e i log tecnici del server, conservati da 6 a 12 mesi.
- **Preferenze:** i cookie \`theme\`, \`language\`, \`annonces-fermees\` e \`ma-liste\`, e la tua scelta sulla misurazione (\`mva.measure\`), le tue risposte (\`mva.layout-check\`), e due indicatori senza data né identificativo (\`mva.session\`, \`mva.revisit\`) che dicono se sei già venuto, perché il browser proponga di installare il sito solo dalla seconda visita.
- **Misurazione del pubblico:** gli identificativi \`mva.visitor\` e \`mva.visit\` (vedi « La misurazione del pubblico »).

Solo con il tuo consenso, i cookie e la memorizzazione di PostHog, e i cookie di Google Analytics (\`_ga\`, \`_ga_<identificativo>\`), per le statistiche delle visite (vedi « Le statistiche delle visite »). Senza il tuo consenso, PostHog conserva nel tuo browser solo questa scelta. La tua scelta è conservata 6 mesi nel tuo browser (\`mva.consent\`), poi ti viene richiesta; il link « Gestisci i cookie », in fondo a questa pagina, permette di cambiarla in qualsiasi momento.

## L'applicazione per ChatGPT

L'applicazione Ma Voiture Aménagée in ChatGPT ha le proprie condizioni e la propria informativa sulla privacy: [L'applicazione Ma Voiture Aménagée in ChatGPT](/application-chatgpt).

## I tuoi diritti

Puoi chiedere l'accesso ai tuoi dati, la loro rettifica o la loro cancellazione scrivendo tramite la [pagina dei contatti](/it/contatti), e presentare un reclamo alla CNIL (https://www.cnil.fr).

## La misurazione del pubblico

Il sito conta da sé le proprie visite, per un solo motivo: sapere quali pagine vengono lette e fino a dove, per migliorarle. Questi dati non servono mai alla pubblicità, non vengono mai trasmessi a terzi né incrociati con un'altra fonte, e non formano alcun profilo: vengono letti solo sotto forma di totali.

Per ogni pagina vista, il tuo browser invia al sito: l'indirizzo della pagina, la pagina precedente della visita, il dominio del sito da cui provieni (senza l'indirizzo completo della sua pagina), i parametri di campagna dell'indirizzo (\`utm_…\` e il codice breve \`cf\` di un biglietto da visita o di un'applicazione, lo stesso per tutti quelli che lo usano; gli altri, come \`gclid\`, vengono tolti prima dell'invio), il tipo di dispositivo, la famiglia del browser, una larghezza dello schermo approssimativa, il tempo di lettura attiva, fin dove hai letto, le parti della pagina lette, le liste di « Kit per attrezzarsi » mostrate e rimaste sullo schermo, l'apertura del menu di un prodotto citato nel testo e i clic sui link del sito, dei prodotti e delle liste. Nessun testo che scrivi viene inviato, e il tuo indirizzo IP non viene mai conservato: serve, sul momento, solo a limitare il numero di invii.

Il tuo browser conserva un identificativo estratto a caso, proprio di questo sito (\`mva.visitor\`, nella sua memoria locale), per 13 mesi al massimo dalla sua creazione, senza mai essere prolungato, e un identificativo di visita (\`mva.visit\`) fino alla chiusura della scheda o a 30 minuti senza attività. Connesso o no, vieni contato allo stesso modo: la misurazione non è mai collegata al tuo account. Le misurazioni sono conservate 25 mesi al massimo, poi cancellate.

Puoi rifiutare la misurazione con il pulsante qui sotto: il tuo browser memorizza questa scelta (\`mva.measure\`) e non invia più nulla. Se il tuo browser invia il segnale *Global Privacy Control*, vale come rifiuto, senza altre azioni.

## Le statistiche delle visite

Se accetti « Statistiche delle visite » (pulsante « Accetta », oppure « Scegli »), il sito attiva PostHog, uno strumento di statistiche ospitato nell'Unione europea e chiamato tramite l'indirizzo del sito. Registra le pagine viste e il percorso sul sito, compresa una registrazione della navigazione (scorrimento, clic), per capire dove le pagine ti perdono. Tutto ciò che scrivi vi è mascherato. Anche le misurazioni del sito descritte sopra gli vengono trasmesse, senza i loro identificativi. Senza il tuo consenso, PostHog conta soltanto la tua visita, in modo anonimo: non deposita alcun cookie, conserva nel tuo browser solo la tua scelta, non registra la navigazione e non ti riconosce da un giorno all'altro (conta i visitatori con un hash calcolato sui suoi server e rinnovato ogni giorno). Con o senza questo consenso, PostHog riceve anche gli errori tecnici delle pagine (il messaggio di errore, la pagina, il browser), per correggerli. Puoi ritirare il tuo consenso con « Gestisci i cookie », in fondo a questa pagina, e la registrazione si ferma subito. Il pulsante « Non misurare le mie visite », qui sopra, ferma anche questo conteggio anonimo, e il segnale *Global Privacy Control* vale come rifiuto di entrambi.

Con lo stesso consenso, il sito carica anche Google Analytics, lo strumento di statistiche di Google (Google Ireland Limited, Gordon House, Barrow Street, Dublino 4, Irlanda), che non richiama mai senza questo consenso. Google Analytics riceve le pagine viste, lo scorrimento, i clic verso altri siti, compresi i link dei prodotti, il sito da cui provieni, il tipo di dispositivo e una posizione approssimativa ricavata dall'indirizzo IP, che non conserva. Deposita i cookie \`_ga\` e \`_ga_<identificativo>\`, conservati al massimo 13 mesi, e i suoi dati sono conservati 14 mesi. Il sito non vi attiva né gli indicatori di Google né la pubblicità personalizzata: lo usa solo per contare le visite, sapere da dove arrivano, con Search Console e Google Ads, e migliorare le sue pagine. Google può trattare questi dati negli Stati Uniti, nel quadro del Data Privacy Framework tra l'Unione europea e gli Stati Uniti. Se ritiri il tuo consenso con « Gestisci i cookie », Google Analytics si ferma subito e i suoi cookie vengono cancellati; anche il segnale *Global Privacy Control* ne impedisce il caricamento.

## Google AdSense

Il sito prepara la visualizzazione di annunci pubblicitari e carica a questo scopo lo script di Google AdSense (Google Ireland Limited, Gordon House, Barrow Street, Dublino 4, Irlanda). Google riceve quindi l'indirizzo IP del tuo dispositivo e quello della pagina, come per ogni file che fornisce. Per ora nessun annuncio viene richiesto né mostrato, e lo script non viene caricato se il tuo browser invia il segnale *Global Privacy Control*. Prima di qualsiasi pubblicità ti verrà chiesto il consenso.
`,
    },
    translationNotice: 'Traduzione a titolo informativo; fa fede la versione francese.',
    frenchVersion: 'Leggi la versione francese',
  },
  panorama: {
    open: 'Ingrandisci la foto a 360 gradi',
    close: 'Chiudi la foto a 360 gradi',
  },

  slideshow: {
    label: 'Presentazione delle foto',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Chiudi la presentazione',
    previous: 'Foto precedente',
    next: 'Foto successiva',
    page: 'Vedi la scheda della foto',
  },

  consent: {
    title: 'Un piccolo cookie?',
    text: 'Il sito usa cookie essenziali al suo funzionamento e, con il tuo consenso, statistiche delle visite.',
    why: 'La mia auto camperizzata è scritto da un appassionato, senza pubblicità: vedere quali pagine ti servono e dove ti perdi è ciò che permette di migliorarle.',
    continueWithoutAccepting: 'Continua senza accettare',
    configure: 'Scegli',
    accept: 'Accetta',
    settingsTitle: 'Le tue preferenze',
    essentials: 'Essenziali',
    essentialsDescription:
      "L'accesso al tuo account, la sicurezza e le tue preferenze. Sempre attivi.",
    statistics: 'Statistiche delle visite',
    statisticsDescription:
      'Le pagine lette e il percorso sul sito, registrati da PostHog (Unione europea) e Google Analytics (Google), senza ciò che scrivi.',
    cancel: 'Annulla',
    validate: 'Conferma',
  },
  measure: {
    measured: 'Le tue visite sono misurate, in modo anonimo.',
    refused: 'Le tue visite non sono misurate su questo browser.',
    privacySignal:
      'Il tuo browser invia il segnale Global Privacy Control: le tue visite non sono misurate.',
    refuse: 'Non misurare le mie visite',
    resume: 'Riprendi la misurazione',
  },
  errors: {
    notFoundTitle: 'Pagina non trovata',
    notFoundText: 'Questa pagina non esiste, o non esiste più. Le guide ti aspettano.',
    errorTitle: 'Si è verificato un errore',
    errorText: 'Il sito ha un problema. Riprova tra un attimo.',
    retry: 'Riprova',
    home: 'Torna alla home',
  },
  safetySign: {
    title: 'Sicurezza in auto camperizzata',
    more: 'Per saperne di più',
    rules: {
      windows: 'Finestrini sempre socchiusi',
      engine: 'Motore spento',
      fire: 'Vietati gas e fuoco',
      heater: 'Nessun riscaldamento ausiliario',
      wood: 'Niente assi durante la marcia',
    },
  },
};
