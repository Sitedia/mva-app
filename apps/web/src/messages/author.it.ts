/** The texts of the pages of the author (AUTH-01, DEC-380), in Italian. */
import type { AuthorMessages } from './author.fr';

export const authorMessages: AuthorMessages = {
  navigation: {
    label: "Pagine dell'autore",
    about: 'Il mio percorso',
    architect: 'Architetto IA',
    services: 'Servizi',
    partners: 'Lavorare insieme',
    contact: 'Contatti',
  },
  architect: {
    title: 'Architetto IA',
    metaDescription:
      "Architetto software, ho progettato l'IA di questo sito: grafo di conoscenza, RAG, assistente con regole rigorose e server MCP. Caso di studio e CV.",
    intro:
      "Sono architetto software da dieci anni. Questo sito è anche il mio progetto di intelligenza artificiale: l'ho progettato dall'inizio alla fine, ed ecco come funziona.",
    figures: ({ concepts, relations }) =>
      `Oggi il grafo conta più di ${concepts} concetti e ${relations} relazioni.`,
    linkedin: 'Il mio profilo LinkedIn',
    sections: [
      {
        title: 'Il problema da risolvere',
        paragraphs: [
          "Un assistente generico risponde con sicurezza, anche quando non sa. Quando si dorme in auto, un errore può essere pericoloso: un fornello acceso nell'abitacolo, i finestrini chiusi tutta la notte. Serviva quindi un assistente che si basi su conoscenze verificate e che dica ciò che non sa.",
        ],
      },
      {
        title: 'Che cosa ho costruito',
        items: [
          "Un grafo di conoscenza: ogni concetto ha la sua scheda, collegata alle altre, con le fonti dei suoi dati. Un'ontologia (l'elenco dei tipi di scheda e dei collegamenti ammessi) lo controlla prima di ogni invio.",
          'Una ricerca aumentata (RAG): la domanda trova i concetti più vicini, segue i loro collegamenti nel grafo, poi due modelli specializzati ordinano i risultati.',
          'Un assistente vincolato a regole rigorose: Léo scrive a partire da questi risultati, seguendo norme di sicurezza, di legge e di protezione dei dati. Le avvertenze sono aggiunte dal codice, non dal modello.',
          'Un sito in otto lingue: un modello traduce, un secondo rilegge e controlli automatici verificano ogni pagina.',
          'Un server MCP: altri assistenti, come ChatGPT, possono interrogare la base.',
          'Una misurazione delle visite sviluppata in proprio e anonima.',
        ],
      },
      {
        title: 'Le mie scelte',
        items: [
          'Ciò che deve essere sicuro è scritto nel codice e testato; il modello si limita a scrivere.',
          'Una domanda senza risposta viene annotata: mostra che cosa manca alla base.',
          'Pochi componenti: Next.js, funzioni Google Cloud e Firestore, senza server da gestire.',
          'Sviluppo con agenti IA, come Claude Code, che guido con specifiche, regole scritte e test.',
        ],
      },
      {
        title: 'Esperienza',
        items: [
          "Dal 2018, architetto software Java, specialista di API, in Airbus: creazione dell'applicazione web che gestisce le API della piattaforma (catalogo, configurazioni, revisioni di sicurezza, rilasci, monitoraggio, diritti di accesso), poi la sua manutenzione. Responsabile tecnico di un team da 3 a 7 sviluppatori, in Francia e in India.",
          '2016-2017, responsabile tecnico Java nel settore bancario: avvio di una soluzione internazionale, messa in sicurezza con esperti interni ed esterni. Capo di un team backend di 5 persone.',
          '2015-2016, responsabile tecnico Java nel settore spaziale: architettura di un software che modella i carichi utili dei satelliti per telecomunicazioni. Capo di un team europeo di 4 persone.',
          '2011-2012, responsabile di un servizio di assistenza informatica e architetto software nelle telecomunicazioni: assistenza alle filiali europee, in inglese, e guida di progetti Java con 2-4 persone.',
          'Dal 2025, architetto software TypeScript e IA sui miei progetti, tra cui questo sito.',
          '2012-2018, tenente della riserva operativa della Gendarmerie francese: comando di una cinquantina di riservisti durante grandi eventi.',
          '2011, capoprogetto tecnico di ARES, premiato dalla Direzione generale della Gendarmerie francese.',
        ],
      },
      {
        title: 'Competenze',
        items: [
          'Linguaggi: Java, TypeScript, JavaScript, SQL, HTML.',
          'Framework: Spring Boot, Spring Cloud, NestJS, Next.js, React.',
          'IA: GraphRAG, embedding e reranking, Gemini, Claude, server MCP, modelli locali.',
          'Strumenti: Google Cloud, Firebase, AWS, Docker, PostgreSQL, Git, Jenkins, SonarQube, Artifactory.',
        ],
      },
      {
        title: 'Formazione',
        items: [
          '2007: laurea in ingegneria informatica presso la 3iL, specializzazione in sicurezza informatica (secondo del mio corso).',
          '2004: licence professionnelle (laurea professionalizzante) in sviluppo Internet e intranet (secondo del mio corso).',
          '2003: DUT in informatica (diploma universitario tecnico biennale) (primo del mio corso).',
        ],
      },
    ],
    button: 'Contattami per una posizione',
  },
  services: {
    title: 'Servizi',
    metaDescription:
      "Una risposta personale alle tue domande sull'auto camperizzata e uscite tra viaggiatori a partire dal 2027. È tutto gratis.",
    intro: 'Il sito non vende niente: quello che propongo qui è gratis, e lo faccio per passione.',
    sections: [
      {
        title: 'Rispondere alle tue domande',
        paragraphs: [
          'Esiti tra due soluzioni per dormire, o la tua auto non è nelle schede? Se il sito e Léo non bastano, scrivimi: ti rispondo via e-mail.',
          "Condivido la mia esperienza. Per l'assicurazione, le norme o la sicurezza del tuo veicolo fanno fede il tuo assicuratore e il manuale del costruttore.",
        ],
      },
      {
        title: 'Partire insieme',
        paragraphs: [
          "Dall'inizio del 2027 organizzerò uscite gratuite con l'applicazione Frimake. Ognuno viaggia con il proprio veicolo e resta responsabile di sé.",
          "Per ricevere un avviso sulla prossima uscita, scrivimi scegliendo l'oggetto «Le uscite».",
        ],
      },
    ],
    button: 'Scrivimi',
  },
  partners: {
    title: 'Lavorare insieme',
    metaDescription:
      'Marchi e produttori: cosa può offrirti «La mia auto camperizzata», test in condizioni reali e un sito in otto lingue.',
    intro:
      'Produci o vendi attrezzatura utile per dormire e viaggiare in auto? Ecco cosa può offrire il sito al tuo marchio.',
    audience: visits =>
      `Il sito riceve più di ${visits} visite al mese, al ritmo degli ultimi 7 giorni rilevati, secondo il suo sistema di misurazione.`,
    sections: [
      {
        title: 'Cosa ti offre il sito',
        items: [
          'Lettori che stanno preparando un acquisto: cercano come dormire, cucinare o fare luce nell’abitacolo.',
          'Schede pratiche, schede per modello di auto e road trip, in otto lingue.',
          "Una conoscenza precisa dei bisogni, ricavata dalle domande che i lettori fanno all'assistente del sito, senza alcun dato personale.",
        ],
      },
      {
        title: 'Cosa possiamo fare',
        items: [
          'Un test del tuo prodotto in condizioni reali, durante un road trip, con le mie foto.',
          'Uno spazio nelle schede in cui il tuo prodotto risponde davvero al bisogno del lettore.',
          'Un video o uno Short che lo mostra in uso.',
        ],
      },
      {
        title: 'Il mio modo di lavorare',
        paragraphs: [
          'Presento solo attrezzatura che uso o che ho testato, con i suoi punti di forza e i suoi limiti. Una collaborazione è sempre segnalata al lettore: è questo che dà valore a un consiglio.',
        ],
      },
    ],
    button: 'Proponi una collaborazione',
  },
  contact: {
    title: 'Contatti',
    metaDescription:
      "Scrivere a Cédric: una domanda sulla tua auto camperizzata, un'offerta di lavoro, una collaborazione o le prossime uscite.",
    intro: 'Leggo tutti i messaggi e ti rispondo via e-mail. Rispondo in francese o in inglese.',
    subjectLabel: 'Oggetto',
    subjects: {
      project: 'Una domanda sul mio progetto',
      hiring: 'Offerta di lavoro',
      partnership: 'Collaborazione',
      trips: 'Le uscite',
      other: 'Altro',
    },
    nameLabel: 'Nome (facoltativo)',
    emailLabel: 'Il tuo indirizzo e-mail',
    messageLabel: 'Il tuo messaggio',
    messageHelper: 'Tra 10 e 5.000 caratteri.',
    consent:
      'Accetto che il mio indirizzo e il mio messaggio siano conservati per 12 mesi, solo per rispondermi.',
    requiredNote: '* Campi obbligatori',
    submit: 'Invia',
    sending: 'Invio in corso…',
    sent: 'Grazie, il tuo messaggio è stato inviato.',
    invalid: 'Controlla il tuo indirizzo e-mail e scrivi un messaggio di almeno 10 caratteri.',
    rateLimited: 'Hai inviato diversi messaggi di recente. Riprova tra qualche minuto.',
    error: "L'invio non è riuscito per il momento. Riprova tra qualche minuto.",
  },
  sheetLine: {
    question: 'Non hai trovato la risposta?',
    leo: 'Chiedi a Léo',
    or: ' oppure',
    write: 'scrivimi',
  },
  writeToAuthor: 'Scrivi a Cédric',
};
