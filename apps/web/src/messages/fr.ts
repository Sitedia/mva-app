/**
 * The texts that the visitors read, in French (rule 5 of AGENTS.md). The code reads them from here only. DEC-299: the
 * other languages have their own file of the same shape (`Messages`), and `messagesOf` picks the one of the page.
 */
import {
  counted,
  methodSentence,
  type MethodCounts,
  type MethodPageKind,
} from '@/text/method-sentence';
import { PRIVACY } from './legal.fr';

export const messages = {
  site: {
    name: 'Ma Voiture Aménagée',
    byline: '',
    // DEC-299: the language of the page for the structured data, the Open Graph tags, and the numbers.
    locale: 'fr-FR',
    shortName: 'Ma Voiture',
    // PWA-01: the name of the application installed from DEV or from the workstation.
    devName: 'MVA Dev',
    localName: 'MVA Local',
    // SEO-02, DEC-357: the text of the image shared by a page without one of its own (the Open Graph image).
    shareImageAlt:
      "SUV gris aménagé, portières et hayon ouverts sur un chemin herbeux, couchage et oreillers visibles, sous-bois d'automne",
    // SEO-06, DEC-364: the site name first, a signal of Google Site Names, then the keywords, within 60 characters.
    homeTitle: 'Ma Voiture Aménagée : aménager sa voiture pour dormir',
    titleTemplate: '%s | Ma Voiture Aménagée',
    description:
      'Aménager sa voiture sans rien percer, y dormir au calme et partir en road trip en France : des fiches pratiques, du choix du matelas à la première nuit.',
    author: 'Cédric',
  },
  // DEC-299: the slugs of the translated static pages, after the prefix of the language (none in French).
  slugs: {
    sheets: 'fiches-pratiques',
    about: 'qui-suis-je',
    architect: 'architecte-ia',
    services: 'services',
    partners: 'travailler-ensemble',
    contact: 'contact',
    chat: 'creer-mon-amenagement',
    privacy: 'confidentialite',
    gearList: 'ma-liste',
    layoutCheck: 'verifier-mon-amenagement',
  },
  // DEC-299: the selector of the language in the header.
  languages: {
    label: 'Langue du site',
  },
  // GLIST-02, DEC-330: « Ma liste », and « Sauvegarder » on a sheet (GLIST-05).
  gearList: {
    title: 'Ma checklist',
    close: 'Fermer la checklist',
    intro:
      'Cochez ce que vous avez déjà : le reste est à prévoir. Votre checklist vous attend ici à votre prochaine visite.',
    unavailable: 'La checklist n’est pas disponible pour le moment. Réessayez dans un instant.',
    count: (ready: number, total: number) => `Prêt : ${ready} sur ${total}`,
    seeItem: (item: string) => `Voir la fiche : ${item}`,
    optionalTitle: 'En option',
    notesTitle: 'Observations',
    notesPlaceholder: 'Une mesure, un achat à prévoir, une chose à vérifier…',
    wishListTitle: 'Ma liste Amazon',
    save: 'Sauvegarder',
    copied: 'Lien copié',
    memory:
      'Votre checklist est gardée un an dans un cookie de votre navigateur, sans compte. Vos observations ne partent pas dans le lien.',
    reset: 'Réinitialiser',
    resetQuestion: 'Effacer vos coches et vos observations ?',
    resetCancel: 'Annuler',
    received: 'Ce lien contient une checklist, et vous en avez déjà une sur cet appareil.',
    receivedReplace: 'Prendre celle du lien',
    receivedKeep: 'Garder la mienne',
  },
  // DEC-321: the banner of the announcements under the header.
  announcements: {
    close: "Fermer l'annonce",
  },
  navigation: {
    label: 'Navigation principale',
    // NAV-05: the entries of the navigation, the same on a computer, on a phone, and in the side bar. DEC-262:
    // « Fiches pratiques » (DEC-285) is the list of the sheets, « Photos des sorties » the road trips, « Mon matériel » the showrooms.
    home: 'Fiches pratiques',
    // DEC-242: « Guides pratiques » names the list of the sheets in the page 404 and the manifest.
    guides: 'Guides pratiques',
    // DEC-282: hub of all published vehicle model sheets, linked from the header and footer so none stay orphaned.
    layoutCheck: 'Vérifier mon aménagement',
    vehicles: 'Voitures aménageables',
    travels: 'Photos des sorties',
    // DEC-278: the page of a conversation with Léo, in the side bar only.
    chat: 'Créer mon aménagement',
    roadtrips: 'Road trips',
    // DEC-216: the shortcut of the manifest that leads to the showrooms.
    gear: 'Mon matériel',
    // DEC-262: the group of the showrooms.
    showrooms: 'Mon matériel',
    about: 'Qui suis-je ?',
    // DEC-269: the base de connaissances, in the side bar only (named « Base documentaire » until DEC-271).
    documents: 'Base de connaissances',
    account: 'Espace utilisateur',
    signedIn: 'Vous êtes connecté',
    openMenu: 'Ouvrir le menu de Ma Voiture Aménagée',
    // DEC-229: the switch of the side bar.
    darkMode: 'Mode sombre',
    // DEC-334: the cross of the menu.
    closeMenu: 'Fermer le menu',
    lightMode: 'Mode clair',
  },
  refusals: {
    READER_SIGN_IN_REQUIRED:
      "Vous avez utilisé les questions offertes aujourd'hui. Avec un compte gratuit, vous en avez davantage.",
    READER_QUOTA_EXCEEDED:
      "Vous avez utilisé toutes vos questions d'aujourd'hui. Revenez demain, dès minuit.",
    CONVERSATION_CEILING_REACHED:
      "L'assistant a répondu à beaucoup de questions aujourd'hui et se repose. Revenez demain, dès minuit.",
    CONVERSATION_MODEL_QUOTA_EXCEEDED:
      "L'assistant est très demandé en ce moment. Réessayez dans quelques minutes.",
    CONVERSATION_MODEL_UNAVAILABLE: "L'assistant n'a pas pu répondre. Réessayez dans un instant.",
    // CONF-08, DEC-160: one fixed message for a refused answer, never a detail.
    CONVERSATION_ANSWER_REFUSED:
      "Cette réponse ne respecte pas les conditions d'utilisation du site. Désolés pour la gêne occasionnée : vous pouvez reformuler votre question.",
    VALIDATION_FAILED: 'La question doit faire entre 2 et 2 000 caractères.',
    QUESTION_PERSONAL_DATA:
      'Votre question contient des données personnelles (adresse e-mail, téléphone, adresse, nom…). Retirez-les, puis posez-la à nouveau.',
    QUESTION_OFF_TOPIC:
      "L'assistant ne répond qu'aux questions sur le voyage et la nuit en voiture aménagée. Reformulez votre question autour de votre voiture.",
    other: 'Le service ne répond pas pour le moment. Réessayez dans un instant.',
    signIn: 'Se connecter',
    signUp: 'Créer un compte',
    articles: 'Lire les guides',
  },
  /** DEC-237: the assistant of the site, an AI named by a first name, always said to be an AI. */
  assistant: {
    name: 'Léo',
  },
  home: {
    // HOME-01: what a car camper is, for a reader and for the search engines, then a link to its sheet.
    heading: 'Voyagez librement avec votre voiture',
    definition: {
      start: 'Une ',
      // The term that the page defines, in bold (HOME-01).
      term: 'voiture aménagée',
      end: " est une voiture de tous les jours où l'on pose de quoi dormir et voyager : un matelas, souvent sur un pont de siège (un support qui comble le vide derrière les sièges avant), et quelques sacs.",
      more: "Ludospace (une voiture haute comme le Berlingo), break, SUV ou citadine, elle garde son usage du quotidien : ce n'est ni un van, ni un camping-car.",
    },
    definitionLink: 'Découvrir les voitures aménagées',
    // The author, after the first sentence of « Qui suis-je ? » (`about.intro`).
    author:
      "Pour moi, le road trip, c'est la liberté, la reconnexion à la nature et le plaisir de prendre son temps. Je raconte ici mes sorties, le matériel que j'emporte et ce que j'apprends en route.",
    authorLink: 'Mon parcours et ma façon de voyager',
    // Its figures are those of the sheet on the storage boxes: they change together.
    kits: {
      title: 'Ma philosophie du «\u{A0}No-kit\u{A0}»',
      intro:
        'Je voyage sans kit ni caisson, par simplicité et par goût du minimalisme : un matelas sur un pont de siège et quelques sacs suffisent pour dormir à plat. Dans une voiture, un kit du commerce a souvent trois défauts :',
      drawbacks: [
        {
          name: 'Son poids',
          text: 'plus de 50 kg pour un kit sur quatre, à soulever à chaque installation.',
        },
        { name: 'Son prix', text: 'plus de 1 000 € pour un kit sur deux.' },
        {
          name: 'Son danger',
          text: "certains ne sont pas pliables, alors qu'ils devraient être rangés en sécurité dans le coffre pour rouler.",
        },
      ],
      choice:
        'Voyager sans kit est le choix que je recommande en premier sur ce site : il apporte de la discrétion et beaucoup de simplicité en road trip.',
      link: "Peser l'intérêt des caissons",
    },
    sections: {
      title: "Commencez l'aventure\u{A0}!",
      // The names of the sections with their size, always counted (HOME-03).
      sheetsTitle: (count: number) => `${count} fiches pratiques, sans kit`,
      gearTitle: 'Mes tests matériel',
      documentsTitle: 'Ma base de connaissances',
      vehiclesTitle: (count: number) => `${count} voitures aménageables`,
      roadtripsTitle: (count: number) => `${count} albums photos de sorties`,
      sheets: "Dormir, cuisiner, s'éclairer, partir, dans l'ordre du chemin.",
      vehicles: 'La longueur du lit et les dimensions, modèle par modèle.',
      layoutCheck: 'Quelques questions, et les points à corriger.',
      roadtrips: 'Mes road trips, en images.',
      gear: "Ce que j'emporte vraiment.",
      documents: 'Les leçons et les témoignages de voyageurs.',
    },
  },
  articles: {
    // LIST-01: the title of the list of the sheets; Google reads the words of the search.
    metaTitle: 'Guides pratiques pour aménager sa voiture',
    // LIST-01: the title that the page of the list shows, its number of sheets counted.
    heading: (count: number) =>
      `Les ${count} fiches pratiques indispensables pour aménager sa voiture`,
    description:
      'Tous les guides de Ma Voiture Aménagée, nourris de retours d’expérience : bivouac, couchage, cuisine, énergie et organisation pour dormir et voyager en voiture.',
    // LIST-01: what the list holds, a whole that has an end, its number of sheets said first.
    intro: (count: number) =>
      `Aménagez votre voiture en ${count} fiches, pour y dormir au calme, cuisiner, s’éclairer et partir en road trip à travers la France, sans caisson d’aménagement.`,
    // DEC-244: the filters of the list are the stages of the path.
    stages: 'Étapes du parcours',
    all: 'Tout',
    empty: 'Aucun article pour le moment.',
    pagination: 'Pagination',
    previous: 'Page précédente',
    next: 'Page suivante',
    page: (page: number) => `Page ${page}`,
    // SEO-03, DEC-243: the home page doesn't take the template of the titles (Next.js applies it to the pages below the
    // root only): the title of a stage of the path (DEC-244) is written whole.
    stageTitle: (name: string) =>
      `Aménager sa voiture : ${name.toLowerCase()} | Ma Voiture Aménagée`,
    stageDescription: (name: string) =>
      `L’étape « ${name} » du parcours de Ma Voiture Aménagée : les fiches pour dormir et voyager en voiture aménagée, sans rien percer.`,
    // DEC-282: distinct visible heading and intro on each indexed stage page (/?etape=<code>) so it isn't a duplicate of /.
    stageHeading: (name: string) => `Aménager sa voiture : ${name.toLowerCase()}`,
    stageIntro: (name: string, count: number) =>
      `${count} fiche${count > 1 ? 's' : ''} pratique${count > 1 ? 's' : ''} pour l’étape « ${name} » : dormir et voyager en voiture aménagée, sans rien percer.`,
  },
  // DEC-282: the hub page of vehicle model sheets (/vehicules).
  vehicles: {
    title: 'Voitures aménageables pour dormir, modèle par modèle',
    metaTitle: 'Voiture aménagée pour dormir : quel modèle choisir ?',
    description:
      'Longueur du couchage, largeur entre les passages de roues, hauteur intérieure et matelas de chaque modèle : Dacia, Renault, Citroën, Peugeot, Volkswagen, Tesla…',
    intro: (count: number) =>
      `${count} modèles rangés par marque, chacun avec la longueur de son couchage, ses dimensions intérieures et un aménagement sans rien percer.`,
    empty: 'Aucune fiche véhicule pour le moment.',
    back: 'Revenir aux voitures',
    // SEO-09: the row of the chips of the brands, the last group, and the line of the figures of a card.
    brands: 'Marques',
    allBrands: 'Toutes',
    otherModels: 'Autres modèles',
    bedLength: (meters: string) => `Couchage ${meters} m`,
    bedRange: (shortest: string, longest: string) => `Couchage ${shortest} à ${longest} m`,
    seats: (count: number) => `${count} ${count === 1 ? 'place' : 'places'}`,
  },
  /** DEC-373: the table and the drawing of the sizes of a vehicle sheet. */
  vehicleSizes: {
    title: (name: string) => `Les cotes du lit, ${name}`,
    size: 'Cote',
    measure: 'Mesure',
    setups: {
      banquette: 'Banquette rabattue',
      pont: 'Banquette rabattue et pont de siège',
      'place-avant': 'Siège passager baissé, pour une personne',
      'sieges-retires': 'Sièges retirés',
      kit: 'Kit du constructeur',
    },
    range: (from: string, to: string) => `${from} à ${to}`,
    sizes: {
      bedLength: 'Longueur du lit',
      bedLengthFront: 'Longueur avec la place avant',
      footWidth: 'Largeur aux pieds, entre les passages de roues',
      headWidth: 'Largeur à la tête',
      headroom: 'Hauteur libre au-dessus du lit',
    },
    caution: 'lit posé sur une planche, un projectile lors d’un choc : à ne pas reproduire',
    /** DEC-415: the four layouts of the bed, each with the tallest person it takes. */
    layouts: {
      title: 'Les configurations possibles',
      none: 'Aucune configuration n’a encore été vérifiée pour ce véhicule.',
      names: {
        'deux-places-arriere': 'Deux places à l’arrière',
        'une-place-arriere': 'Une place à l’arrière',
        'une-place-passager': 'Une place, sur toute la longueur',
        'plancher-fourgonnette': 'Plancher nu d’une fourgonnette',
      },
      /** DEC-424: a kit bears its name, or that of who built it. */
      kitName: (name: string, maker: string) =>
        `Deux places à l’arrière avec le kit ${name} de ${maker}`,
      homemadeName: (maker: string) =>
        `Deux places à l’arrière avec le caisson fait maison de ${maker}`,
      variantNames: {
        pack: 'Deux places à l’arrière avec kit',
        'sieges-retires': 'Deux places à l’arrière, sièges retirés',
      },
      texts: {
        'deux-places-arriere':
          'Toute la banquette est rabattue ; le matelas va du dos des sièges avant au hayon, sur un pont de siège.',
        'une-place-arriere':
          'La grande partie de la banquette est rabattue ; l’autre reste relevée.',
        'une-place-passager':
          'Le siège passager est baissé ; le matelas va du tableau de bord au hayon.',
        'plancher-fourgonnette':
          'Le matelas se pose sur le plancher de chargement, derrière les sièges avant.',
        pack: 'Le lit se déplie d’un caisson posé dans le coffre : il est plus haut, donc plus près du plafond.',
        caisson:
          'Le lit repose sur un caisson, qui se replie dans le coffre, banquette relevée, avant de rouler.',
        'sieges-retires':
          'Le matelas se pose sur le plancher, à la place des sièges arrière retirés.',
      },
      /** DEC-422: what each kind of bed is good for, the same on every car. */
      advantages: {
        onePerson: ['Vous profitez de la banquette arrière pour vous asseoir à l’arrière'],
        twoPeople: [
          'Vous dormez à deux, ou dans un grand lit pour vous seul',
          'Seul, vous rangez toutes vos affaires le long du lit, sur un côté',
        ],
        kit: ['Une solution clé en main', 'Du confort et des rangements'],
        homemade: ['Un lit à vos mesures, à construire vous-même'],
      },
      /** DEC-425: about what a bed costs, and what that covers. */
      budget: (amount: string) => `Budget : environ ${amount}`,
      budgetCovers: {
        'pont-1': 'Un pont de siège et un matelas',
        'pont-2': 'Un pont de siège et deux matelas une place',
        'matelas-1': 'Un matelas une place',
        'matelas-2': 'Deux matelas une place',
        kit: 'Le kit avec son matelas',
        'kit-maison': 'Le bois, la quincaillerie et le matelas',
      },
      /** DEC-429: the beds that were studied and set aside. */
      discouraged: {
        title: 'Les configurations non recommandées',
        rear: 'À l’arrière, pour une ou deux personnes',
        open: 'Pourquoi ?',
        ceiling: {
          short: (size: string) => `Plafond trop bas : ${size} au-dessus du matelas`,
          why: (size: string, least: string) =>
            `Il faut au moins ${least} entre le dessus du matelas et le plafond pour se tourner et s’installer. Ici, avec un matelas fin de 5 cm, il reste ${size}.`,
        },
        seat: {
          short: (weight: string) => `Siège passager limité à ${weight}`,
          why: (weight: string) =>
            `D’après la notice, le dossier du siège passager, rabattu vers l’avant, porte ${weight} au plus : moins que le poids d’un adulte. S’y allonger peut abîmer la voiture.`,
        },
        length: {
          short: (size: string) => `Lit trop court : ${size}`,
          why: (size: string, least: string) =>
            `Il faut au moins ${least} pour s’allonger, même replié. Ici, le lit mesure ${size}.`,
        },
        /** DEC-445: a mattress for one on a bench that only folds whole. */
        bench: {
          short: 'Banquette d’un seul bloc',
          why: 'La banquette se rabat d’un seul tenant. Un matelas d’une place n’en couvre qu’une partie : le reste, sans protection, risque de s’abîmer sous le poids de vos affaires.',
        },
        seeOthers: 'Les configurations présentées plus haut conviennent mieux.',
        noOther:
          'Aucun lit n’est recommandé dans cette voiture. Allongez-vous dedans pour vous faire votre propre avis.',
      },
      weight: (kilograms: number) => `${kilograms} kg`,
      atMost: (kilograms: number) => `${kilograms} kg au plus`,
      tallest: (size: string) => `Taille max : ${size}`,
      anySize: 'Toutes les tailles',
      /** DEC-427: a length that nobody measured. */
      about: (size: string) => `environ ${size}`,
      estimated: 'Estimation, à vérifier dans votre voiture',
      /** DEC-428: a kit to try, on a car that shows no bed. */
      idea: {
        label: 'Une piste à essayer',
        two: 'Deux places à l’arrière, à créer vous-même',
        one: 'Une place, sur toute la longueur, à créer vous-même',
        text: 'Un kit en plusieurs éléments, à vos mesures, qui se range entièrement dans le coffre, banquette relevée, avant de reprendre la route.',
      },
      allViews: 'Les vues du lit',
      criteria: {
        length: 'Longueur du matelas',
        headWidth: 'Largeur du matelas aux épaules',
        footWidth: 'Largeur du matelas aux pieds',
        width: 'Largeur du matelas',
        headroom: 'Hauteur au-dessus du lit',
        bench: 'Banquette',
        seat: 'Siège passager',
        bootDepth: 'Profondeur du coffre, banquette en place',
      },
      notes: { monobloc: 'd’un seul bloc', option: 'en deux parties, en option' },
      sizesTitle: 'Mesures',
      /** DEC-423: the first two in the panel « Sécurité », the last one under the beds. */
      warnings: {
        driver:
          'Le siège conducteur doit toujours rester libre. S’il est avancé ou incliné vers l’avant, il doit pouvoir se remettre en position de conduite en quelques secondes, sans être bloqué par l’aménagement.',
        stowing: 'Tout kit doit être rangé et sécurisé dans le coffre avant de reprendre la route.',
        sizes:
          'Les dimensions peuvent varier d’une finition à l’autre, ou contenir des erreurs. Vérifiez toujours les mesures du véhicule avant l’achat.',
      },
      only: (names: string) => `${names} seulement`,
      atLeast: (size: string) => `il en faut ${size}`,
      criterion: (name: string, text: string) => `${name} : ${text}`,
      split: 'en deux parties',
      flat: 'se met à plat',
      open: 'Voir les dimensions du matelas',
      close: 'Fermer',
      views: {
        volume: 'En volume',
        top: 'Vue de dessus',
        side: 'Vue de côté',
      },
      words: {
        front: 'avant',
        tailgate: 'hayon',
        bridge: 'pont de siège',
        box: 'caisson',
        length: 'longueur du matelas',
        width: 'largeur',
        height: 'hauteur',
      },
    },
    /** The names of the sources of a size, in its tooltip. */
    sourcesLabel: (count: number): string => (count === 1 ? 'Source : ' : 'Sources : '),
    /** DEC-446: over the link toward « Vérifier mon aménagement ». */
    checkText:
      'Votre voiture est déjà aménagée ? Quelques questions suffisent pour voir ce qui est à corriger.',
    measureTitle: 'Mesurez votre voiture en 2 minutes',
    measureIntro: 'Deux voitures du même modèle peuvent différer. Avant d’acheter un matelas :',
    measureSteps: [
      'Banquette rabattue, allongez-vous dedans, hayon fermé : c’est le meilleur test.',
      'Longueur : du hayon fermé au dos des sièges avant, avancés au maximum.',
      'Longueur côté passager : du hayon fermé au tableau de bord, siège passager baissé.',
      'Largeur : entre les passages de roues, à l’endroit le plus étroit.',
      'Hauteur : du dossier rabattu au plafond, en retirant l’épaisseur du matelas.',
    ],
  },
  article: {
    updated: (date: string) => `Mis à jour le ${date}`,
    // PAGE-13, PAGE-14: the label of the summary of a sheet, and its table of contents.
    summary: 'En bref',
    contents: 'Sommaire',
    signedBy: (author: string) => `— ${author}`,
    testimonySource: 'Source',
    caution: (subject: string) => `⚠ À ne pas reproduire : ${subject}`,
    // TESTI-15 (DEC-324): the link under « Témoignages (n) » to the page of /savoir that shows them all.
    moreTestimonies: 'Voir plus de témoignages',
    // DEC-250: the row of the photos of the author after the first chapter, and the image of the header in large.
    enlarge: 'Agrandir la photo',
    // VIDEO-02: the button of the facade of the video of a page.
    playVideo: (title: string) => `Lire la vidéo : ${title}`,
    // VIDEO-06, DEC-359: under a video not to reproduce, toward the sheet of its risk.
    // VIDEO-07, DEC-360: on the facade of a video not public yet, the moment it goes online, in UTC.
    videoUpcoming: (publishedAt: string) =>
      `Vidéo en ligne le ${new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(publishedAt))} UTC`,
    videoCaution: (subject: string) =>
      `⚠ À ne pas reproduire : la fiche sur ${subject} explique pourquoi`,
    // DEC-209: the one title of the row of the lists of products, after an article, a road trip, a photo, or an answer.
    gear: "Kits pour s'équiper",
    // NEXT-01: « Pour continuer », up to four reads after an article, each with its reason (DEC-176, DEC-209).
    // DEC-228: « Continuer la lecture » instead of « Pour continuer ».
    nextSheetTitle: 'Passer à la fiche suivante',
    seeOuting: 'Voir la sortie',
    nextTitle: 'Continuer la lecture',
    // DEC-334: the link back to the list, under a page.
    back: 'Revenir aux fiches pratiques',
    // DEC-253: the signature under the date of a sheet, beside the photo of the author: « Cédric, concepteur de… ».
    signature: 'concepteur de voitures aménagées',
  },
  // CONV-01, DEC-231: the conversation under an article, opened by its opener.
  conversation: {
    title: 'Application à votre projet',
    label: 'Votre message',
    // CONV-11: the name of the chip at the end of a chapter, for a screen reader.
    askChip: (question: string) => `Demander à Léo : ${question}`,
    // CHAT-08, DEC-259, DEC-276: shown while the question is asked again after a refusal for quota.
    retrying: 'Léo est très demandé : nouvelle tentative…',
    send: 'Envoyer',
    over: 'Cette conversation est arrivée au bout de ses messages.',
    restart: 'Nouvelle conversation',
  },
  /** DEC-333: the floating button of Léo and his window, on every page. */
  leo: {
    launch: 'Demander à Léo',
    title: 'Léo, assistant IA',
    hello: "Bonjour, je suis Léo, l'IA de Ma Voiture Aménagée.",
    question: 'Quelle est votre question ?',
    close: 'Fermer la conversation',
  },
  /** DEC-278: the page of a conversation with Léo, without an article (`/creer-mon-amenagement`). */
  chatPage: {
    title: 'Créer mon aménagement',
    description:
      "Posez votre question à Léo, l'IA de Ma Voiture Aménagée : dormir, cuisiner, s'éclairer et partir en road trip en voiture aménagée.",
    // DEC-292: a general opener, so that the reader asks the question they want; its chip is an example question.
    opener:
      "Posez votre question sur l'aménagement de votre voiture : dormir, cuisiner, s'éclairer, se laver ou partir en road trip. Les réponses s'appuient sur les fiches et les témoignages du site, et une précision vous sera parfois demandée, pour un conseil adapté à votre voyage. Quelle est votre question ?",
    openerReply: 'Comment dormir dans sa voiture ?',
  },
  chat: {
    send: "Demander à l'IA",
    steps: [
      'Recherche dans la base de connaissances …',
      'Sélection des sources …',
      // DEC-288: the last step: no model checks the answer after it is written.
      'Rédaction de la réponse …',
    ],
    headerPlaceholder: 'Demander à Léo…',
    // DEC-235, DEC-292: the placeholder of the field of the header, which opens a conversation with Léo.
    searchPlaceholder: 'Rechercher',
    close: 'Fermer',
  },
  // LEGAL-01: the regulatory notice, after an article or an answer that gives a legal information (DEC-150).
  // CONF-11, DEC-174: the folded panel of the warnings of an answer, after its text.
  safety: {
    title: (count: number) => `Sécurité (${count})`,
    /** DEC-241: the window « Sécurité » of an answer that holds the regulatory notice only. */
    plain: 'Sécurité',
    more: 'en savoir plus',
  },
  /** DEC-238: the line of links under an answer, and its windows. */
  answerDetails: {
    sources: (count: number) => `Sources (${count})`,
    close: 'Fermer',
    readMore: (count: number) => `Lire aussi (${count})`,
    testimonies: 'Témoignages',
    source: 'Source',
    raw: 'Données brutes',
    rawLoading: 'Lecture de la base de connaissances…',
    rawRefused: "Les données brutes sont réservées à l'administrateur connecté.",
    rawQuestion: 'Question',
    anchors: 'Ancres',
    edges: 'Relations parcourues',
    chapters: 'Chapitres reclassés',
    communities: 'Communautés',
    copy: 'Copier le JSON',
    copied: 'JSON copié',
    json: 'JSON complet',
    sourcesTitle: 'Sources',
  },
  /** DEC-235: the icons under an answer, and the short line under the fixed field of a page in conversation. */
  answerActions: {
    copy: 'Copier',
    copied: 'Copié',
    share: 'Partager',
  },
  answerNotice: {
    // DEC-237: what the answer is, then who has authority; the details of the errors are in « Comment ça marche ».
    notice: (size: string | null) =>
      `Réponse générée par Léo, IA entraînée et spécialisée dans l'aménagement des voitures${size ? ` (${size})` : ''}. Les textes officiels, l'assureur et la notice du constructeur font foi.`,
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} notions, ${testimonies} retours d'expérience et ${relations} relations`,
    /** CONV-08: the label of the chip that sends the proposed reply. */
    reply: (reply: string) => `Répondre « ${reply} »`,
  },
  stickyField: {
    send: 'Envoyer',
    // DEC-271: the placeholder of the field while Léo writes the answer.
    thinking: 'Léo prépare sa réponse…',
    // DEC-256, DEC-257: who Léo is, under the field, its specialty in bold, with the size of its knowledge when counted.
    assistant: 'Léo, IA',
    specialty: "spécialisée dans l'aménagement des voitures",
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} notions · ${testimonies} témoignages · ${relations} relations`,
  },
  /** METH-01 to METH-04, DEC-375: « Sources et méthode », how each page is made. */
  method: {
    sentence: (page: MethodPageKind, counts: MethodCounts) =>
      methodSentence(
        'fr-FR',
        {
          sheet: 'Cette fiche est tirée',
          lesson: 'Cette leçon est tirée',
          page: 'Cette page est tirée',
        }[page],
        [
          counted(
            counts.notions,
            "d'une notion de la base de Cédric",
            n => `de ${n} notions de la base de Cédric`,
          ),
          counted(counts.experiences, "de l'un de ses vécus", n => `de ${n} de ses vécus`),
          counted(
            counts.testimonies,
            "d'un témoignage de voyageur",
            n => `de ${n} témoignages de voyageurs`,
          ),
          counted(
            counts.measures,
            "d'une mesure qu'il a relevée lui-même",
            n => `de ${n} mesures qu'il a relevées lui-même`,
          ),
        ],
        counted(
          counts.sources,
          `${backed(counts)} sur une source`,
          n => `${backed(counts)} sur ${n} sources`,
        ),
      ),
    written: "Le texte est rédigé avec l'IA, à partir de cette base seulement",
    link: 'comment le site est fait',
    reviewedBy: 'Relue par',
    reviewedOn: (date: string) => `le ${date}`,
    panel: 'Méthode utilisée',
    // METH-03: over the list of the notions of the panel.
    panelIntro: (count: number) =>
      `Cette page a été rédigée à partir ${count > 1 ? `de ${count} notions renseignées` : "d'une notion renseignée"} par l'auteur dans la base de connaissances :`,
    allNotions: (count: number) => `Voir les ${count} notions`,
    askNotion: (name: string) =>
      `Que sait la base sur ${name.replace(/^(?:(?:Le|La|Les|Un|Une)\s|L['’])/u, article => article.toLowerCase())} ?`,
  },
  /** DEC-198: the notice of every article, written by an enthusiast, never a reference; DEC-271: shorter. */
  articleNotice: {
    title: 'Écrit par un passionné',
    text: "Les règles citées valent en France. Les textes officiels, l'assureur et la notice du constructeur font foi, et chacun reste responsable de ses choix.",
    // A translated page says so after the notice (none in French, the language of the site).
    translated: null as string | null,
  },
  // SEO-10, DEC-376: the words of the Markdown version of a page.
  markdown: {
    address: 'Page : ',
    reviewed: (author: string, date: string) => `Relue par ${author} le ${date}`,
    author: (author: string) => `Auteur : ${author}, concepteur de voitures aménagées`,
    scope:
      'Périmètre : voitures et ludospaces, en France métropolitaine ; un aménagement posé, sans rien fixer dans la voiture (« No-kit »)',
    // DEC-390: the rules of the safety sign and the philosophy of the site, the same in every file.
    safetyIntro: 'Ces règles valent pour toutes les pages du site, quel que soit leur sujet.',
    safetyReasons: {
      windows:
        "environ 1,5 cm est un minimum, même sous la pluie ou par grand froid ; vitres fermées, l'air ne se renouvelle plus, le CO2 et l'humidité s'accumulent.",
      engine:
        "dormir moteur allumé expose à une intoxication mortelle au monoxyde de carbone, surtout quand la neige bouche le pot d'échappement.",
      fire: "dans la voiture, un réchaud ou une flamme expose à l'incendie et au monoxyde de carbone, un gaz invisible et inodore ; le réchaud ne s'allume que dehors.",
      heater:
        "un chauffage à gaz, à pétrole ou à flamme dans l'habitacle expose au même gaz ; un duvet grand froid et une bouillotte tiennent chaud sans ce risque.",
      wood: "une planche peut porter le lit à l'arrêt ; avant de rouler, elle se range et se cale dans le coffre, banquette relevée. Laissée dans l'habitacle, elle ne plie pas lors d'un choc et devient un projectile, même bien arrimée ; un pont de siège semi-rigide et des sacs souples la remplacent.",
    },
    safetySources: 'Quelques sources :',
    philosophyTitle: 'La philosophie du site, le « No-kit »',
    philosophyIntro:
      'Ma Voiture Aménagée aide à dormir et à voyager dans sa voiture de tous les jours (citadine, break, SUV, ludospace), en France métropolitaine. Ses conseils se lisent dans ce cadre.',
    philosophy: [
      "Rien de fixé : ni vis, ni perçage, ni colle ; l'aménagement se pose, et la voiture se vide et retrouve sa configuration d'usine en moins de 15 minutes.",
      'Prête à rouler : avant de prendre la route, le lit se range, et le matelas, le pont de siège et les sacs sont calés ou sanglés.',
      "Une zone grise évitée : en France, une transformation notable du véhicule demande une nouvelle réception (Code de la route, article R321-16 : https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006841763) ; un aménagement posé, sans rien de fixé, s'en prémunit, et l'assureur confirme ce qu'il couvre.",
      'Peu de matériel : un matelas, un pont de siège, des occultants et des sacs souples suffisent pour commencer.',
      "Du vécu et des sources : les road trips de l'auteur, des témoignages attribués à leurs auteurs et des mesures sourcées ; le site inspire, et chacun reste libre de ses choix.",
    ],
    product: 'Produit : ',
    photo: 'Photo : ',
    panorama: 'Photo à 360 degrés : ',
    context: 'Contexte de la base',
    contextIntro:
      'Ce que la base de connaissances du site sait aussi de ce sujet. Chaque ligne est déjà publiée sur le site, à la page donnée en lien.',
    lexicon: 'Lexique',
    further: 'Pour aller plus loin',
    previous: 'Page précédente : ',
    next: 'Page suivante : ',
    questions: "Questions à poser à Léo, l'assistant du site : ",
    languages: 'Dans les autres langues : ',
    label: (text: string) => `${text} : `,
  },
  legalNotice: {
    title: 'Informations réglementaires données à titre indicatif',
    text: "elles valent en France et peuvent être inexactes ou dépassées ; le texte officiel, la mairie, l'assureur ou la notice du constructeur font foi, et ce site, écrit par un particulier, n'est pas une source juridique.",
  },
  documents: {
    // DEC-269: the base de connaissances (DEC-271), one page per notion of the knowledge graph, without image.
    title: 'Base de connaissances',
    metaTitle: 'Base de connaissances de la voiture aménagée',
    description:
      'Les notions de la voiture aménagée, une par page, avec les témoignages de voyageurs. Chaque document renvoie à sa fiche pratique.',
    pageTitle: (page: number) => `Base de connaissances, page ${page}`,
    pageDescription: (page: number) =>
      `Page ${page} de la base de connaissances de la voiture aménagée : les notions, une par page, avec les témoignages de voyageurs.`,
    searchLabel: 'Chercher dans la base de connaissances',
    searchPlaceholder: 'Une notion, un équipement, un lieu…',
    searchButton: 'Chercher',
    resultsTitle: (query: string) => `Recherche : « ${query} »`,
    count: (count: number) =>
      count === 0 ? 'Aucun document ne correspond.' : `${count} résultat${count > 1 ? 's' : ''}.`,
    noResult: 'Rien trouvé dans la base : posez plutôt la question à Léo.',
    all: 'Toute la base',
    empty: 'La base de connaissances arrive bientôt.',
    testimonies: (count: number) => `${count} témoignage${count > 1 ? 's' : ''}`,
    sheet: 'Fiche pratique',
    testimoniesTitle: 'Témoignages',
    related: 'Notions liées',
    products: 'Le matériel',
    // DEC-287: the pages of the kinds of the documents, and the links of a lesson.
    kindTitle: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const title = {
        lecon: 'Les leçons de la voiture aménagée',
        temoignages: 'Les témoignages de voyageurs en voiture aménagée',
        vecus: "Les vécus de l'auteur en voiture aménagée",
        video: 'Les vidéos de la voiture aménagée',
      }[kind];
      return page > 1 ? `${title}, page ${page}` : title;
    },
    kindDescription: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const description = {
        lecon:
          'Les leçons de la base de connaissances : chaque notion de la voiture aménagée expliquée, avec sa fiche pratique.',
        temoignages:
          'Les témoignages de voyageurs en voiture aménagée, réunis par thème : ce qu’ils font, ce qui les sépare, ce qu’ils conseillent.',
        vecus:
          "Les vécus de l'auteur en voiture aménagée, réunis par thème, tels qu'il les a racontés.",
        video:
          "Les vidéos de l'auteur, ses tests en voiture aménagée, chacune avec sa transcription.",
      }[kind];
      return page > 1 ? `Page ${page}. ${description}` : description;
    },
    fiche: 'Approfondit la fiche :',
    themeLink: (name: string, count: number) => `${name} (${count})`,
    experiencesTitle: "Les vécus de l'auteur",
    // VIDEO-04, DEC-359: the title of the transcript of the page of a video.
    transcriptTitle: 'La transcription de la vidéo',
    back: 'Revenir aux leçons',
  },
  product: {
    // DEC-224: the price stays at the shop, never copied; DEC-271: the button names the shop, « Voir sur Amazon ».
    see: (shop: string) => `Voir sur ${shop}`,
    partner: 'Lien partenaire, peut générer une commission',
  },
  gear: {
    // DEC-242: the page of the showrooms, each with its kits.
    title: 'Mes tests matériel pour partir en road trip',
    // DEC-282: search-oriented <title> for /tests-materiel while keeping the page heading concise.
    metaTitle: 'Matériel pour voiture aménagée',
    description:
      'Des kits de matériel pour dormir et voyager en voiture, réunis par usage chez chaque enseigne. Seuls les liens vers Amazon sont des liens partenaires : ils ne vous coûtent rien de plus et soutiennent le site.',
    metaDescription:
      'Des kits de matériel pour dormir et voyager en voiture : couchage, cuisine, énergie, hygiène et rangement.',
    // SHOW-12, DEC-339: the page of the test of a product of a showroom.
    testTitle: 'Le test',
    testInProgress: 'Le test de ce produit est en cours de rédaction.',
    back: 'Revenir à la vitrine',
    productTitle: (name: string) => `${name}, le test`,
    productDescription: (name: string) =>
      `Le test de ${name}, matériel emporté en road trip par l'auteur du site.`,
  },
  account: {
    answersTitle: 'Mes questions',
    answerDate: (date: string) => `Posée le ${date}`,
    noAnswer: "Aucune question pour l'instant.",
    signInTitle: 'Bon retour parmi nous',
    signUpTitle: 'Créer votre compte',
    gain: (limit: number) => `Avec un compte gratuit : ${limit} questions par jour à l'assistant.`,
    gainUnknown: "Avec un compte gratuit, vous posez davantage de questions à l'assistant.",
    modes: 'Choix',
    signIn: 'Se connecter',
    signUp: 'Créer un compte',
    google: 'Continuer avec Google',
    or: 'ou avec votre adresse e-mail',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    passwordHint: '8 caractères au moins.',
    forgotten: 'Mot de passe oublié ?',
    withoutAccount: 'Continuer sans compte',
    waiting: {
      google: 'Connexion avec Google…',
      password: 'Vérification de votre adresse…',
      session: 'Ouverture de votre session…',
      done: 'Vous êtes connecté',
    },
    slow: 'La connexion prend plus de temps que prévu.',
    retry: 'Réessayer',
    cancel: 'Annuler',
    noGoogleAccount:
      "La connexion avec Google n'a pas abouti : aucun compte n'a été choisi. Vous pouvez réessayer.",
    resetSent:
      'Si un compte existe pour cette adresse, un e-mail pour choisir un nouveau mot de passe vient de partir.',
    resetNeedsEmail: "Écrivez d'abord votre adresse e-mail.",
    verificationSent:
      'Un e-mail de vérification vient de partir. Ouvrez le lien qu’il contient pour profiter de toutes vos questions.',
    errors: {
      'auth/invalid-credential': 'Adresse ou mot de passe incorrect.',
      'auth/wrong-password': 'Adresse ou mot de passe incorrect.',
      'auth/user-not-found': 'Adresse ou mot de passe incorrect.',
      'auth/email-already-in-use': 'Un compte existe déjà pour cette adresse : connectez-vous.',
      'auth/weak-password': 'Choisissez un mot de passe de 8 caractères au moins.',
      'auth/invalid-email': "Cette adresse e-mail n'est pas valide.",
      'auth/too-many-requests': 'Trop de tentatives. Réessayez dans quelques minutes.',
      'auth/network-request-failed': 'La connexion a échoué. Vérifiez votre réseau.',
      READER_EMAIL_DOMAIN_BLOCKED:
        'Les adresses e-mail jetables ne sont pas acceptées. Utilisez votre adresse habituelle.',
      READER_SESSION_INVALID: 'La connexion a expiré. Recommencez.',
      other: 'La connexion a échoué. Réessayez dans un instant.',
    },
    title: 'Mon compte',
    signedInAs: 'Connecté avec',
    verified: 'Adresse vérifiée',
    unverified:
      "Adresse pas encore vérifiée : ouvrez le lien de l'e-mail de vérification. Vous ne l'avez pas reçu ? Déconnectez-vous puis reconnectez-vous, un nouvel e-mail partira.",
    questionsLeft: (remaining: number, limit: number) =>
      `Questions à l'assistant aujourd'hui : ${remaining} sur ${limit}.`,
    signOut: 'Se déconnecter',
    deleteTitle: 'Supprimer mon compte',
    deleteText: (email: string) =>
      `Votre compte ${email} sera supprimé, et son identifiant retiré de vos questions. Pour confirmer, écrivez votre adresse e-mail.`,
    deleteConfirm: 'Supprimer définitivement',
    deleteMismatch: "L'adresse ne correspond pas à celle du compte.",
  },
  about: {
    title: 'Qui suis-je ?',
    metaDescription:
      'Ma Voiture Aménagée est un blog personnel : ma façon de voyager et de dormir en voiture, mes choix et ma philosophie du roadtrip.',
    photoAlt: 'Cédric, au bord d’une falaise au coucher du soleil',
    intro:
      "Je m'appelle Cédric. Ingénieur logiciel, je pars souvent en voiture aménagée dans le sud de la France, à la montagne, à la mer ou à la campagne.",
    blogTitle: 'Un blog personnel',
    blogText:
      "Ma Voiture Aménagée est un blog personnel. J'y raconte ma façon de voyager et de dormir en voiture, telle que je la vis sur la route. Ce que j'écris n'engage que moi : ce sont mes retours d'expérience, pas des règles.",
    philosophyTitle: 'Ma philosophie du roadtrip',
    philosophyText:
      'Ma philosophie du roadtrip tient en quelques mots : le « No-kit », le minimalisme, la discrétion et le respect de la nature. J’emporte peu, je ne fixe rien dans la voiture, je reste discret là où je dors, et je laisse chaque endroit comme je l’ai trouvé.',
    choiceTitle: 'Mes choix, pas des règles.',
    choiceText:
      'Je ne voyage ni avec une tente de toit, ni avec un box d’aménagement : par simplicité et par goût du minimalisme, et pour l’esprit tranquille de ne pas m’encombrer. C’est mon choix. Chacun voyage comme il l’entend, et ces solutions sont peut-être les bonnes pour vous.',
    siteTitle: 'Ce que vous trouverez ici',
    // DEC-362: what the site is made of (the work of the author first), with the size of the knowledge when it is
    // known, then what the AI does, in two lists.
    site: {
      practiceIntro: 'Ce que vous trouverez ici, ce sont :',
      practice: [
        "deux ans de pratique dans l'aménagement de voitures et les road trips,",
        'des recherches sur la science, la loi et les témoignages,',
        'des tests de matériel réalisés en conditions réelles.',
      ],
      knowledge: (size: { concepts: string; testimonies: string } | null) =>
        `Ce travail m'a permis de constituer une base de connaissances de ${size ? `plus de ${size.concepts} notions et ${size.testimonies} témoignages` : 'plusieurs centaines de notions et de témoignages'} dans le domaine de l'aménagement de voitures.`,
      aiIntro: "J'utilise l'intelligence artificielle sur ce site pour :",
      ai: [
        'structurer toute cette connaissance dans une base de données graphique (une base qui relie les notions entre elles),',
        'extraire la connaissance sous la forme de pages Web, traduites dans 7 langues,',
        'effectuer des recherches avancées via un RAG (Retrieval-Augmented Generation - Modèles IA dédiés à la recherche augmentée),',
        "vous offrir un assistant, Léo, qui s'appuie sur ce RAG pour répondre à vos questions (ses réponses ne parlent pas en mon nom).",
      ],
      review: 'Je relis les pages une à une : une page relue le dit, avec la date de sa relecture.',
    },
    contactTitle: 'Me contacter',
    contactText: 'Une question, une remarque, une erreur repérée ? Écrivez-moi par le formulaire.',
    followText: 'Pour suivre mes sorties et les nouveautés du site :',
    // DEC-190: the row of the articles of the author's philosophy, at the end of the page.
  },
  footer: {
    linksLabel: 'Informations sur le site',
    followTitle: 'Suivez-moi',
    followLabel: 'Suivre Ma Voiture Aménagée',
    photoTerms: 'Conditions des photos',
    legal: 'Mentions légales',
    privacy: 'Confidentialité',
    cookies: 'Gérer les cookies',
    copyright: (year: number) => `© ${year} Ma Voiture Aménagée`,
    /** AFF-03: the sentence of the Amazon Associates programme, word for word, on every page (DEC-204). */
    amazonDisclosure:
      'En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.',
    // DEC-299: after the links to the pages in French only, on a translated page; nothing in French.
    inFrench: '',
  },
  // SITE-04, DEC-299: the privacy notice; a translation says that the French one is authoritative, and links to it.
  privacy: {
    page: PRIVACY,
    translationNotice: '',
    frenchVersion: '',
  },
  // PANO-04: the button that opens the photo at 360 degrees over the whole screen, and the one that closes it.
  panorama: {
    open: 'Agrandir la photo à 360 degrés',
    close: 'Fermer la photo à 360 degrés',
  },

  // GAL-05: the slideshow of the photos of a road trip, and the photo of the header of an article opened in large.
  slideshow: {
    label: 'Diaporama des photos',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Fermer le diaporama',
    previous: 'Photo précédente',
    next: 'Photo suivante',
    // PHOTO-01: the page of the photo, from the slideshow.
    page: 'Voir la fiche de la photo',
  },

  consent: {
    title: 'Un petit cookie ?',
    text: 'Le site utilise des cookies essentiels à son fonctionnement et, avec votre accord, des statistiques des visites.',
    why: 'Ma Voiture Aménagée est écrit par un passionné, sans publicité : voir quelles pages vous servent et où vous décrochez est ce qui permet de les améliorer.',
    continueWithoutAccepting: 'Continuer sans accepter',
    configure: 'Choisir',
    accept: 'Accepter',
    settingsTitle: 'Vos préférences',
    essentials: 'Essentiels',
    essentialsDescription:
      'La connexion à votre compte, la sécurité et vos préférences. Toujours actifs.',
    statistics: 'Statistiques des visites',
    statisticsDescription:
      'Les pages lues et le parcours sur le site, enregistrés par PostHog (Union européenne) et Google Analytics (Google), sans ce que vous écrivez.',
    cancel: 'Annuler',
    validate: 'Valider',
  },
  measure: {
    measured: 'Vos visites sont mesurées, de façon anonyme.',
    refused: 'Vos visites ne sont pas mesurées sur ce navigateur.',
    privacySignal:
      'Votre navigateur envoie le signal Global Privacy Control : vos visites ne sont pas mesurées.',
    refuse: 'Ne pas mesurer mes visites',
    resume: 'Reprendre la mesure',
  },
  errors: {
    notFoundTitle: 'Page introuvable',
    notFoundText: "Cette page n'existe pas, ou plus. Les guides vous attendent.",
    errorTitle: 'Une erreur est survenue',
    errorText: 'Le site rencontre un problème. Réessayez dans un instant.',
    retry: 'Réessayer',
    home: "Retour à l'accueil",
  },
  safetySign: {
    title: 'La sécurité en voiture aménagée',
    more: 'En savoir plus',
    rules: {
      windows: 'Vitres toujours entrouvertes',
      engine: 'Moteur éteint',
      fire: 'Gaz et feu interdits',
      heater: 'Pas de chauffage auxiliaire',
      wood: 'Pas de planche en roulant',
    },
  },
};

/** DEC-303: the words of the sections of the site in the address of a full language (`/en/knowledge`). */
export type SectionKey = 'knowledge' | 'roadtrips' | 'photos' | 'vehicles' | 'gear';

/**
 * DEC-299: the shape of the messages of every language. DEC-303: the slugs of the sections are those of the languages
 * where the whole site is translated; French keeps its own paths (`navigation/paths.ts`).
 */
export type Messages = Omit<typeof messages, 'slugs'> & {
  slugs: typeof messages.slugs & Partial<Record<SectionKey, string>>;
};

/** METH-01: « appuyés » agrees with what comes before the sources. */
function backed(counts: MethodCounts): string {
  if (counts.experiences + counts.testimonies > 0) return 'appuyés';
  return counts.notions + counts.measures > 1 ? 'appuyées' : 'appuyée';
}
