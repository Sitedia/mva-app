/**
 * The texts of the pages of the author (AUTH-01, DEC-380), in French: the only pages of the site written in the first
 * person. No surname, no address, no city: the site never says where the author lives.
 */
import type { ContactSubject } from '@mva/shared';

/** A part of a page of the author: its title, its paragraphs, then its list. */
export type AuthorSection = { title: string; paragraphs?: string[]; items?: string[] };

/** A page of the author made of parts, ending on a button to the contact form. */
export type AuthorPageText = {
  title: string;
  metaDescription: string;
  intro: string;
  sections: AuthorSection[];
  button: string;
};

export type AuthorMessages = {
  /** The links between the pages of the author, at their top. */
  navigation: {
    label: string;
    about: string;
    architect: string;
    services: string;
    partners: string;
    contact: string;
  };
  architect: AuthorPageText & {
    figures: (size: { concepts: string; relations: string }) => string;
    linkedin: string;
  };
  services: AuthorPageText;
  partners: AuthorPageText & { audience: (visits: string) => string };
  contact: {
    title: string;
    metaDescription: string;
    intro: string;
    subjectLabel: string;
    subjects: Record<ContactSubject, string>;
    nameLabel: string;
    emailLabel: string;
    messageLabel: string;
    messageHelper: string;
    consent: string;
    /** What the asterisk of the labels means. */
    requiredNote: string;
    submit: string;
    sending: string;
    sent: string;
    invalid: string;
    rateLimited: string;
    error: string;
  };
  /** CONT-03: the line at the end of a sheet: « question » « leo », « or » « write ». */
  sheetLine: { question: string; leo: string; or: string; write: string };
  /** CONT-05: under an answer of Léo that lacks what the reader asked. */
  writeToAuthor: string;
};

export const authorMessages: AuthorMessages = {
  navigation: {
    label: "Pages de l'auteur",
    about: 'Mon parcours',
    architect: 'Architecte IA',
    services: 'Services',
    partners: 'Travailler ensemble',
    contact: 'Contact',
  },
  architect: {
    title: 'Architecte IA',
    metaDescription:
      "Architecte logiciel, j'ai conçu l'IA de ce site : graphe de connaissances, recherche augmentée (RAG), assistant encadré et serveur MCP. Étude de cas et CV.",
    intro:
      "Je suis architecte logiciel depuis dix ans. Ce site est aussi mon projet d'intelligence artificielle : je l'ai conçu de bout en bout, et voici comment il fonctionne.",
    figures: ({ concepts, relations }) =>
      `Aujourd'hui, le graphe compte plus de ${concepts} notions et ${relations} relations.`,
    linkedin: 'Mon profil LinkedIn',
    sections: [
      {
        title: 'Le problème à résoudre',
        paragraphs: [
          "Un assistant généraliste répond avec assurance, même quand il ne sait pas. Quand on dort dans sa voiture, une erreur peut être dangereuse : un réchaud allumé dans l'habitacle, des vitres fermées toute la nuit. Il fallait donc un assistant qui s'appuie sur des connaissances vérifiées, et qui dise ce qu'il ne sait pas.",
        ],
      },
      {
        title: 'Ce que j’ai construit',
        items: [
          'Un graphe de connaissances : chaque notion a sa fiche, reliée aux autres, avec les sources de ses faits. Une ontologie (la liste des types de fiches et des liens permis) la contrôle avant tout envoi.',
          'Une recherche augmentée (RAG) : la question trouve les notions les plus proches, suit leurs liens dans le graphe, puis deux modèles spécialisés classent les résultats.',
          'Un assistant encadré : Léo rédige à partir de ces résultats, sous des règles de sécurité, de droit et de protection des données. Les mises en garde sont ajoutées par le code, pas par le modèle.',
          'Un site en huit langues : un modèle traduit, un second relit, et des contrôles automatiques vérifient chaque page.',
          "Un serveur MCP : d'autres assistants, comme ChatGPT, peuvent interroger la base.",
          "Une mesure d'audience maison, anonyme.",
        ],
      },
      {
        title: 'Mes choix',
        items: [
          'Ce qui doit être sûr est écrit dans le code et testé ; le modèle ne fait que rédiger.',
          'Une question sans réponse est notée : elle montre ce qui manque à la base.',
          'Peu de composants : Next.js, des fonctions Google Cloud et Firestore, sans serveur à entretenir.',
          "Je développe avec des agents d'IA, comme Claude Code, que j'encadre par des spécifications, des règles écrites et des tests.",
        ],
      },
      {
        title: 'Expérience',
        items: [
          "Depuis 2018, architecte logiciel Java, spécialiste des API, chez Airbus : création de l'application web qui gère les API de la plateforme (catalogue, configurations, revues de sécurité, déploiements, supervision, droits d'accès), puis sa maintenance. Responsable technique d'une équipe de 3 à 7 développeurs, en France et en Inde.",
          "2016-2017, responsable technique Java dans la banque : mise en place d'une solution internationale, sécurisée avec des experts internes et externes. Chef d'une équipe backend de 5 personnes.",
          "2015-2016, responsable technique Java dans le spatial : architecture d'un logiciel qui modélise les charges utiles des satellites de télécommunication. Chef d'une équipe européenne de 4 personnes.",
          "2011-2012, responsable d'un support informatique et architecte logiciel dans les télécommunications : support des filiales européennes, en anglais, et conduite de projets Java avec 2 à 4 personnes.",
          'Depuis 2025, architecte logiciel TypeScript et IA sur mes propres projets, dont ce site.',
          "2012-2018, lieutenant de la réserve opérationnelle de la Gendarmerie : encadrement d'une cinquantaine de réservistes lors de grands événements.",
          "2011, chef de projet technique d'ARES, primé par la Direction générale de la Gendarmerie.",
        ],
      },
      {
        title: 'Compétences',
        items: [
          'Langages : Java, TypeScript, JavaScript, SQL, HTML.',
          'Frameworks : Spring Boot, Spring Cloud, NestJS, Next.js, React.',
          'IA : GraphRAG, embeddings et reranking, Gemini, Claude, serveurs MCP, modèles locaux.',
          'Outils : Google Cloud, Firebase, AWS, Docker, PostgreSQL, Git, Jenkins, SonarQube, Artifactory.',
        ],
      },
      {
        title: 'Formation',
        items: [
          "2007 : diplôme d'ingénieur en informatique de 3iL, spécialité sécurité informatique (deuxième de promotion).",
          '2004 : licence professionnelle Développement Internet et intranet (deuxième de promotion).',
          '2003 : DUT informatique (major de promotion).',
        ],
      },
    ],
    button: 'Me contacter pour un poste',
  },
  services: {
    title: 'Services',
    metaDescription:
      'Une réponse personnelle à vos questions sur la voiture aménagée, et des sorties entre voyageurs à partir de 2027. Tout est gratuit.',
    intro: 'Le site ne vend rien : ce que je propose ici est gratuit, et je le fais par passion.',
    sections: [
      {
        title: 'Répondre à vos questions',
        paragraphs: [
          "Vous hésitez entre deux couchages, ou votre voiture n'est pas dans les fiches ? Si le site et Léo ne suffisent pas, écrivez-moi : je vous réponds par e-mail.",
          "Je partage mon expérience. Pour l'assurance, la réglementation ou la sécurité de votre véhicule, votre assureur et la notice du constructeur font foi.",
        ],
      },
      {
        title: 'Partir ensemble',
        paragraphs: [
          "À partir du début de 2027, j'organiserai des sorties gratuites avec l'application Frimake. Chacun voyage dans son propre véhicule et reste responsable de lui-même.",
          'Pour être prévenu de la prochaine sortie, écrivez-moi en choisissant le sujet « Les sorties ».',
        ],
      },
    ],
    button: 'M’écrire',
  },
  partners: {
    title: 'Travailler ensemble',
    metaDescription:
      'Marques et fabricants : ce que Ma Voiture Aménagée peut vous apporter, des tests en conditions réelles et un site en huit langues.',
    intro:
      'Vous fabriquez ou vendez du matériel utile pour dormir et voyager en voiture ? Voici ce que le site peut apporter à votre marque.',
    audience: visits =>
      `Le site reçoit plus de ${visits} visites par mois, au rythme des 7 derniers jours relevés, d'après sa propre mesure d'audience.`,
    sections: [
      {
        title: 'Ce que le site vous apporte',
        items: [
          'Des lecteurs qui préparent un achat : ils cherchent comment dormir, cuisiner ou s’éclairer dans leur voiture.',
          'Des fiches pratiques, des fiches par modèle de voiture et des road trips, en huit langues.',
          "Une connaissance fine des besoins, tirée des questions que les lecteurs posent à l'assistant du site, sans aucune donnée personnelle.",
        ],
      },
      {
        title: 'Ce que nous pouvons faire',
        items: [
          'Un test de votre produit en conditions réelles, en road trip, avec mes propres photos.',
          'Une place dans les fiches où votre produit répond vraiment au besoin du lecteur.',
          'Une vidéo ou un Short qui le montre en situation.',
        ],
      },
      {
        title: 'Ma façon de travailler',
        paragraphs: [
          "Je ne présente que du matériel que j'utilise ou que j'ai testé, avec ses atouts et ses limites. Un partenariat est toujours signalé au lecteur : c'est ce qui donne de la valeur à une recommandation.",
        ],
      },
    ],
    button: 'Proposer un partenariat',
  },
  contact: {
    title: 'Contact',
    metaDescription:
      'Écrire à Cédric : une question sur votre voiture aménagée, un recrutement, un partenariat ou les prochaines sorties.',
    intro: 'Je lis chaque message et je vous réponds par e-mail.',
    subjectLabel: 'Sujet',
    subjects: {
      project: 'Une question sur mon projet',
      hiring: 'Recrutement',
      partnership: 'Partenariat',
      trips: 'Les sorties',
      other: 'Autre',
    },
    nameLabel: 'Nom (facultatif)',
    emailLabel: 'Votre adresse e-mail',
    messageLabel: 'Votre message',
    messageHelper: 'Entre 10 et 5 000 caractères.',
    consent:
      "J'accepte que mon adresse et mon message soient conservés 12 mois, seulement pour me répondre.",
    requiredNote: '* Champs obligatoires',
    submit: 'Envoyer',
    sending: 'Envoi…',
    sent: 'Merci, votre message a bien été envoyé.',
    invalid: 'Vérifiez votre adresse e-mail et écrivez un message d’au moins 10 caractères.',
    rateLimited: 'Vous avez envoyé plusieurs messages récemment. Réessayez dans quelques minutes.',
    error: 'L’envoi a échoué pour le moment. Réessayez dans quelques minutes.',
  },
  sheetLine: {
    question: 'Vous n’avez pas trouvé votre réponse ?',
    leo: 'Posez-la à Léo',
    or: ', ou',
    write: 'écrivez-moi',
  },
  writeToAuthor: 'Écrire à Cédric',
};
