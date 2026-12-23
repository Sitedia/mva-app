/** The texts of the pages of the author (AUTH-01, DEC-380), in German. */
import type { AuthorMessages } from './author.fr';

export const authorMessages: AuthorMessages = {
  navigation: {
    label: 'Seiten des Autors',
    about: 'Mein Werdegang',
    architect: 'KI-Architekt',
    services: 'Angebote',
    partners: 'Zusammenarbeiten',
    contact: 'Kontakt',
  },
  architect: {
    title: 'KI-Architekt',
    metaDescription:
      'Als Softwarearchitekt habe ich die KI dieser Website entworfen: Wissensgraph, RAG, Assistent mit Leitplanken und MCP-Server. Fallstudie und Lebenslauf.',
    intro:
      'Ich bin seit zehn Jahren Softwarearchitekt. Diese Website ist auch mein eigenes KI-Projekt: Ich habe sie von Anfang bis Ende selbst entworfen, und so funktioniert sie.',
    figures: ({ concepts, relations }) =>
      `Heute umfasst der Graph mehr als ${concepts} Konzepte und ${relations} Beziehungen.`,
    linkedin: 'Mein LinkedIn-Profil',
    sections: [
      {
        title: 'Das Problem, das zu lösen war',
        paragraphs: [
          'Ein allgemeiner Assistent antwortet selbstsicher, auch wenn er es nicht weiß. Wer im Auto schläft, den kann ein Fehler in Gefahr bringen: ein brennender Kocher im Innenraum, die ganze Nacht geschlossene Fenster. Es brauchte also einen Assistenten, der sich auf geprüftes Wissen stützt und sagt, was er nicht weiß.',
        ],
      },
      {
        title: 'Was ich gebaut habe',
        items: [
          'Ein Wissensgraph: Jedes Konzept hat einen eigenen Eintrag, verknüpft mit den anderen, mit den Quellen seiner Fakten. Eine Ontologie (die Liste der erlaubten Eintragstypen und Verknüpfungen) prüft ihn vor jeder Übertragung.',
          'Eine erweiterte Suche (RAG): Die Frage findet die nächstliegenden Konzepte, folgt ihren Verknüpfungen im Graphen, dann sortieren zwei spezialisierte Modelle die Ergebnisse.',
          'Ein Assistent mit Leitplanken: Léo formuliert aus diesen Ergebnissen, nach Regeln zu Sicherheit, Recht und Datenschutz. Die Warnhinweise fügt der Code hinzu, nicht das Modell.',
          'Eine Website in acht Sprachen: Ein Modell übersetzt, ein zweites liest gegen, und automatische Kontrollen prüfen jede Seite.',
          'Ein MCP-Server: Andere Assistenten wie ChatGPT können die Wissensdatenbank abfragen.',
          'Eine selbst gebaute, anonyme Reichweitenmessung.',
        ],
      },
      {
        title: 'Meine Entscheidungen',
        items: [
          'Was sicher sein muss, steht im Code und wird getestet; das Modell formuliert nur.',
          'Eine Frage ohne Antwort wird notiert: Sie zeigt, was in der Wissensdatenbank fehlt.',
          'Wenige Bausteine: Next.js, Google-Cloud-Funktionen und Firestore, ohne Server, der gewartet werden muss.',
          'Ich entwickle mit KI-Agenten wie Claude Code, denen ich mit Spezifikationen, schriftlichen Regeln und Tests einen Rahmen gebe.',
        ],
      },
      {
        title: 'Berufserfahrung',
        items: [
          'Seit 2018 Java-Softwarearchitekt, spezialisiert auf APIs, bei Airbus: Aufbau der Webanwendung, die die APIs der Plattform verwaltet (Katalog, Konfigurationen, Sicherheitsprüfungen, Deployments, Überwachung, Zugriffsrechte), danach deren Wartung. Technischer Leiter eines Teams von 3 bis 7 Entwicklern in Frankreich und Indien.',
          '2016–2017 technischer Leiter für Java-Entwicklung im Bankwesen: Einführung einer internationalen Lösung, mit internen und externen Fachleuten abgesichert. Leiter eines Backend-Teams von 5 Personen.',
          '2015–2016 technischer Leiter für Java-Entwicklung in der Raumfahrt: Architektur einer Software, die die Nutzlasten von Telekommunikationssatelliten modelliert. Leiter eines europäischen Teams von 4 Personen.',
          '2011–2012 Leiter eines IT-Support-Teams und Softwarearchitekt in der Telekommunikation: Support der europäischen Tochtergesellschaften auf Englisch und Leitung von Java-Projekten mit 2 bis 4 Personen.',
          'Seit 2025 Softwarearchitekt für TypeScript und KI in eigenen Projekten, darunter diese Website.',
          '2012–2018 Leutnant der operativen Reserve der französischen Gendarmerie: Führung von rund fünfzig Reservisten bei Großveranstaltungen.',
          '2011 technischer Projektleiter von ARES, ausgezeichnet von der Generaldirektion der französischen Gendarmerie.',
        ],
      },
      {
        title: 'Kenntnisse',
        items: [
          'Programmiersprachen: Java, TypeScript, JavaScript, SQL, HTML.',
          'Frameworks: Spring Boot, Spring Cloud, NestJS, Next.js, React.',
          'KI: GraphRAG, Embeddings und Reranking, Gemini, Claude, MCP-Server, lokale Modelle.',
          'Werkzeuge: Google Cloud, Firebase, AWS, Docker, PostgreSQL, Git, Jenkins, SonarQube, Artifactory.',
        ],
      },
      {
        title: 'Ausbildung',
        items: [
          '2007: Ingenieurdiplom in Informatik von der 3iL, Schwerpunkt IT-Sicherheit (Zweiter des Jahrgangs).',
          '2004: Licence professionnelle (berufsbezogener Bachelor) in Internet- und Intranetentwicklung (Zweiter des Jahrgangs).',
          '2003: DUT Informatik (zweijähriges technisches Hochschuldiplom) (Jahrgangsbester).',
        ],
      },
    ],
    button: 'Mich wegen einer Stelle kontaktieren',
  },
  services: {
    title: 'Angebote',
    metaDescription:
      'Eine persönliche Antwort auf deine Fragen zum ausgebauten Auto und ab 2027 gemeinsame Ausflüge mit anderen Reisenden. Alles ist kostenlos.',
    intro:
      'Die Website verkauft nichts: Was ich hier anbiete, ist kostenlos, und ich tue es aus Leidenschaft.',
    sections: [
      {
        title: 'Antworten auf deine Fragen',
        paragraphs: [
          'Du schwankst zwischen zwei Schlaflösungen, oder dein Auto kommt in den Ratgebern nicht vor? Wenn die Website und Léo nicht reichen, schreib mir: Ich antworte dir per E-Mail.',
          'Ich teile meine Erfahrung. Bei Versicherung, Vorschriften oder der Sicherheit deines Fahrzeugs gilt, was dein Versicherer und die Anleitung des Herstellers sagen.',
        ],
      },
      {
        title: 'Gemeinsam losfahren',
        paragraphs: [
          'Ab Anfang 2027 organisiere ich kostenlose gemeinsame Ausflüge mit der App Frimake. Jeder fährt in seinem eigenen Fahrzeug und bleibt für sich selbst verantwortlich.',
          'Wenn du vom nächsten Ausflug erfahren möchtest, schreib mir und wähle den Betreff „Gemeinsame Ausflüge“.',
        ],
      },
    ],
    button: 'Mir schreiben',
  },
  partners: {
    title: 'Zusammenarbeiten',
    metaDescription:
      'Marken und Hersteller: was „Mein Mini-Camper“ dir bieten kann, Tests unter realen Bedingungen und eine Website in acht Sprachen.',
    intro:
      'Du stellst nützliche Ausrüstung zum Schlafen und Reisen im Auto her oder verkaufst sie? Das kann die Website für deine Marke tun.',
    audience: visits =>
      `Die Website hat mehr als ${visits} Besuche im Monat, hochgerechnet aus den letzten 7 erfassten Tagen, laut ihrer eigenen Reichweitenmessung.`,
    sections: [
      {
        title: 'Was die Website dir bietet',
        items: [
          'Leser, die einen Kauf vorbereiten: Sie wollen wissen, wie man im Auto schläft, kocht oder Licht macht.',
          'Praktische Ratgeber, Seiten zu einzelnen Automodellen und Roadtrips, in acht Sprachen.',
          'Eine genaue Kenntnis der Bedürfnisse, gewonnen aus den Fragen, die Leser dem Assistenten der Website stellen, ganz ohne personenbezogene Daten.',
        ],
      },
      {
        title: 'Was wir machen können',
        items: [
          'Ein Test deines Produkts unter realen Bedingungen, auf einem Roadtrip, mit meinen eigenen Fotos.',
          'Ein Platz in den Ratgebern, in denen dein Produkt wirklich zum Bedarf des Lesers passt.',
          'Ein Video oder ein Short, das es im Einsatz zeigt.',
        ],
      },
      {
        title: 'So arbeite ich',
        paragraphs: [
          'Ich stelle nur Ausrüstung vor, die ich selbst nutze oder getestet habe, mit ihren Stärken und Grenzen. Eine Partnerschaft wird für die Leser immer gekennzeichnet: Genau das gibt einer Empfehlung ihren Wert.',
        ],
      },
    ],
    button: 'Eine Partnerschaft vorschlagen',
  },
  contact: {
    title: 'Kontakt',
    metaDescription:
      'An Cédric schreiben: eine Frage zu deinem ausgebauten Auto, ein Jobangebot, eine Partnerschaft oder die nächsten Ausflüge.',
    intro:
      'Ich lese jede Nachricht und antworte dir per E-Mail. Ich antworte auf Französisch oder Englisch.',
    subjectLabel: 'Betreff',
    subjects: {
      project: 'Eine Frage zu meinem Projekt',
      hiring: 'Stellenangebot',
      partnership: 'Partnerschaft',
      trips: 'Gemeinsame Ausflüge',
      other: 'Sonstiges',
    },
    nameLabel: 'Name (freiwillig)',
    emailLabel: 'Deine E-Mail-Adresse',
    messageLabel: 'Deine Nachricht',
    messageHelper: 'Zwischen 10 und 5.000 Zeichen.',
    consent:
      'Ich bin damit einverstanden, dass meine Adresse und meine Nachricht 12 Monate gespeichert werden, nur um mir zu antworten.',
    requiredNote: '* Pflichtfelder',
    submit: 'Senden',
    sending: 'Wird gesendet…',
    sent: 'Danke, deine Nachricht wurde gesendet.',
    invalid: 'Prüfe deine E-Mail-Adresse und schreib eine Nachricht mit mindestens 10 Zeichen.',
    rateLimited:
      'Du hast in letzter Zeit mehrere Nachrichten gesendet. Versuch es in ein paar Minuten noch einmal.',
    error: 'Das Senden hat gerade nicht geklappt. Versuch es in ein paar Minuten noch einmal.',
  },
  sheetLine: {
    question: 'Keine Antwort gefunden?',
    leo: 'Frag Léo',
    or: ' oder',
    write: 'schreib mir',
  },
  writeToAuthor: 'An Cédric schreiben',
};
