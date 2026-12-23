/** The texts of the pages of the author (AUTH-01, DEC-380), in Dutch. */
import type { AuthorMessages } from './author.fr';

export const authorMessages: AuthorMessages = {
  navigation: {
    label: "Pagina's van de auteur",
    about: 'Mijn loopbaan',
    architect: 'AI-architect',
    services: 'Diensten',
    partners: 'Samenwerken',
    contact: 'Contact',
  },
  architect: {
    title: 'AI-architect',
    metaDescription:
      'Als softwarearchitect ontwierp ik de AI van deze site: kennisgraaf, RAG, een assistent met strikte regels en een MCP-server. Casestudy en cv.',
    intro:
      'Ik ben al tien jaar softwarearchitect. Deze site is ook mijn project rond kunstmatige intelligentie: ik heb hem van begin tot eind ontworpen, en zo werkt hij.',
    figures: ({ concepts, relations }) =>
      `Op dit moment telt de graaf meer dan ${concepts} concepten en ${relations} relaties.`,
    linkedin: 'Mijn LinkedIn-profiel',
    sections: [
      {
        title: 'Het op te lossen probleem',
        paragraphs: [
          'Een algemene assistent antwoordt vol zelfvertrouwen, ook als hij het niet weet. Wie in zijn auto slaapt, kan door een fout in gevaar komen: een brandend kooktoestel in de auto, ramen die de hele nacht dicht zijn. Er was dus een assistent nodig die steunt op gecontroleerde kennis en die zegt wat hij niet weet.',
        ],
      },
      {
        title: 'Wat ik gebouwd heb',
        items: [
          'Een kennisgraaf: elk concept heeft een eigen fiche, verbonden met de andere, met de bronnen van de feiten. Een ontologie (de lijst van toegestane soorten fiches en verbanden) controleert alles vóór elke verzending.',
          'Retrieval-augmented generation (RAG): de vraag vindt de dichtstbijzijnde concepten, volgt hun verbanden in de graaf, waarna twee gespecialiseerde modellen de resultaten rangschikken.',
          'Een assistent met strikte regels: Léo schrijft op basis van die resultaten, binnen voorschriften voor veiligheid, recht en gegevensbescherming. De waarschuwingen worden door de code toegevoegd, niet door het model.',
          'Een site in acht talen: een model vertaalt, een tweede leest na en automatische controles gaan elke pagina na.',
          'Een MCP-server: andere assistenten, zoals ChatGPT, kunnen de kennisbank bevragen.',
          'Een eigen, anonieme bezoekersmeting.',
        ],
      },
      {
        title: 'Mijn keuzes',
        items: [
          'Wat veilig moet zijn, staat in de code en wordt getest; het model schrijft alleen.',
          'Een vraag zonder antwoord wordt genoteerd: die laat zien wat er in de kennisbank ontbreekt.',
          'Weinig onderdelen: Next.js, Google Cloud-functies en Firestore, zonder server om te onderhouden.',
          'Ik ontwikkel met AI-agenten, zoals Claude Code, die ik stuur met specificaties, geschreven regels en tests.',
        ],
      },
      {
        title: 'Ervaring',
        items: [
          "Sinds 2018 Java-softwarearchitect, gespecialiseerd in API's, bij Airbus: bouw van de webapplicatie die de API's van het platform beheert (catalogus, configuraties, beveiligingsreviews, uitrol, monitoring, toegangsrechten), daarna het onderhoud ervan. Technisch leider van een team van 3 tot 7 ontwikkelaars, in Frankrijk en India.",
          '2016-2017, technisch leider Java in de bankwereld: opzetten van een internationale oplossing, beveiligd met interne en externe experts. Leider van een backendteam van 5 personen.',
          '2015-2016, technisch leider Java in de ruimtevaart: architectuur van software die de nuttige lading van telecomsatellieten modelleert. Leider van een Europees team van 4 personen.',
          '2011-2012, hoofd van een IT-supportteam en softwarearchitect in de telecommunicatie: ondersteuning van de Europese dochterondernemingen, in het Engels, en leiding van Java-projecten met 2 tot 4 personen.',
          'Sinds 2025 softwarearchitect TypeScript en AI voor mijn eigen projecten, waaronder deze site.',
          '2012-2018, luitenant bij de operationele reserve van de Franse Gendarmerie: leiding over een vijftigtal reservisten tijdens grote evenementen.',
          '2011, technisch projectleider van ARES, bekroond door de algemene directie van de Franse Gendarmerie.',
        ],
      },
      {
        title: 'Vaardigheden',
        items: [
          'Talen: Java, TypeScript, JavaScript, SQL, HTML.',
          'Frameworks: Spring Boot, Spring Cloud, NestJS, Next.js, React.',
          'AI: GraphRAG, embeddings en reranking, Gemini, Claude, MCP-servers, lokale modellen.',
          'Tools: Google Cloud, Firebase, AWS, Docker, PostgreSQL, Git, Jenkins, SonarQube, Artifactory.',
        ],
      },
      {
        title: 'Opleiding',
        items: [
          '2007: ingenieursdiploma informatica van 3iL, specialisatie IT-beveiliging (tweede van mijn jaar).',
          '2004: licence professionnelle (professionele bachelor) Internet- en intranetontwikkeling (tweede van mijn jaar).',
          '2003: DUT informatica (tweejarig technisch universiteitsdiploma) (eerste van mijn jaar).',
        ],
      },
    ],
    button: 'Neem contact op over een functie',
  },
  services: {
    title: 'Diensten',
    metaDescription:
      'Een persoonlijk antwoord op je vragen over de omgebouwde auto, en gezamenlijke tochten met andere reizigers vanaf 2027. Alles is gratis.',
    intro: 'De site verkoopt niets: wat ik hier aanbied, is gratis, en ik doe het uit passie.',
    sections: [
      {
        title: 'Je vragen beantwoorden',
        paragraphs: [
          'Twijfel je tussen twee slaapoplossingen, of staat je auto niet in de fiches? Als de site en Léo niet genoeg zijn, schrijf me dan: ik antwoord je per e-mail.',
          'Ik deel mijn ervaring. Voor verzekering, regelgeving of de veiligheid van je voertuig zijn je verzekeraar en de handleiding van de fabrikant leidend.',
        ],
      },
      {
        title: 'Samen op pad',
        paragraphs: [
          'Vanaf begin 2027 organiseer ik gratis gezamenlijke tochten met de app Frimake. Iedereen reist in zijn eigen voertuig en blijft verantwoordelijk voor zichzelf.',
          'Wil je bericht krijgen over de volgende tocht, schrijf me dan en kies het onderwerp ‘Gezamenlijke tochten’.',
        ],
      },
    ],
    button: 'Schrijf me',
  },
  partners: {
    title: 'Samenwerken',
    metaDescription:
      'Merken en fabrikanten: wat ‘Mijn omgebouwde auto’ je kan bieden, tests in echte omstandigheden en een site in acht talen.',
    intro:
      'Maak of verkoop je handige uitrusting om in de auto te slapen en te reizen? Dit kan de site voor je merk betekenen.',
    audience: visits =>
      `De site krijgt meer dan ${visits} bezoeken per maand, op basis van de laatste 7 gemeten dagen, volgens zijn eigen bezoekersmeting.`,
    sections: [
      {
        title: 'Wat de site je biedt',
        items: [
          'Lezers die een aankoop voorbereiden: ze willen weten hoe ze in hun auto kunnen slapen, koken of voor licht zorgen.',
          'Praktische fiches, fiches per automodel en roadtrips, in acht talen.',
          'Een goed beeld van de behoeften, gehaald uit de vragen die lezers aan de assistent van de site stellen, zonder enig persoonsgegeven.',
        ],
      },
      {
        title: 'Wat we kunnen doen',
        items: [
          "Een test van je product in echte omstandigheden, tijdens een roadtrip, met mijn eigen foto's.",
          'Een plaats in de fiches waar je product echt aansluit bij wat de lezer nodig heeft.',
          'Een video of een Short die het in gebruik laat zien.',
        ],
      },
      {
        title: 'Mijn manier van werken',
        paragraphs: [
          'Ik stel alleen uitrusting voor die ik gebruik of getest heb, met haar sterke punten en beperkingen. Een samenwerking wordt altijd aan de lezer gemeld: dat geeft een aanbeveling haar waarde.',
        ],
      },
    ],
    button: 'Stel een samenwerking voor',
  },
  contact: {
    title: 'Contact',
    metaDescription:
      'Schrijf naar Cédric: een vraag over je omgebouwde auto, een vacature, een samenwerking of de volgende tochten.',
    intro:
      'Ik lees elk bericht en antwoord je per e-mail. Ik antwoord in het Frans of in het Engels.',
    subjectLabel: 'Onderwerp',
    subjects: {
      project: 'Een vraag over mijn project',
      hiring: 'Vacature',
      partnership: 'Samenwerking',
      trips: 'Gezamenlijke tochten',
      other: 'Anders',
    },
    nameLabel: 'Naam (optioneel)',
    emailLabel: 'Je e-mailadres',
    messageLabel: 'Je bericht',
    messageHelper: 'Tussen 10 en 5.000 tekens.',
    consent:
      'Ik ga ermee akkoord dat mijn adres en mijn bericht 12 maanden bewaard worden, alleen om mij te antwoorden.',
    requiredNote: '* Verplichte velden',
    submit: 'Versturen',
    sending: 'Versturen…',
    sent: 'Bedankt, je bericht is verstuurd.',
    invalid: 'Controleer je e-mailadres en schrijf een bericht van minstens 10 tekens.',
    rateLimited:
      'Je hebt onlangs meerdere berichten verstuurd. Probeer het over een paar minuten opnieuw.',
    error: 'Het versturen is nu niet gelukt. Probeer het over een paar minuten opnieuw.',
  },
  sheetLine: {
    question: 'Je antwoord niet gevonden?',
    leo: 'Vraag het aan Léo',
    or: ' of',
    write: 'schrijf me',
  },
  writeToAuthor: 'Schrijf naar Cédric',
};
