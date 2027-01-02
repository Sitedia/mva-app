/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418), in French. Neutral words only: « à corriger », « à
 * vérifier », « déjà bien fait », never a mark nor a guarantee; a rule of law says « en France » in its own sentence.
 */
import type { PointCode, Severity } from '@/layout-check/fix-points';
import type { ChoiceCode, QuestionCode } from '@/layout-check/questions';

export type LayoutCheckMessages = {
  title: string;
  metaTitle: string;
  description: string;
  intro: string;
  /** The notice in one line, before the first question. */
  shortNotice: string;
  /** The notice above every result, never folded. */
  notice: string;
  memory: string;
  car: string;
  start: string;
  position: (rank: number, count: number) => string;
  severalChoices: string;
  previous: string;
  next: string;
  later: string;
  readMore: string;
  severities: Record<Severity, string>;
  insteadLabel: string;
  resultTitle: string;
  answeredOn: (date: string) => string;
  toFix: string;
  nothingToFix: string;
  toCheck: string;
  toCheckHelp: string;
  done: string;
  review: string;
  gearList: string;
  /** Erases the answers, and shows the first screen again. */
  restart: string;
  questions: Record<QuestionCode, string>;
  choices: Record<ChoiceCode, string>;
  /** `why`: what the problem is; `instead`: what replaces it. */
  points: Record<PointCode, { why: string; instead: string }>;
};

export const layoutCheckMessages: LayoutCheckMessages = {
  title: 'Vérifier mon aménagement',
  metaTitle: 'Vérifier mon aménagement de voiture',
  description:
    'Lit, rangements, poids, air, chauffage, électricité : répondez à quelques questions et voyez les points à corriger dans votre voiture aménagée.',
  intro:
    'Une question à la fois, sur votre voiture aménagée. À la fin, vous voyez ce qui est à corriger, ce qui est à vérifier et ce qui est déjà bien fait.',
  shortNotice: 'Ce résultat est une aide : la notice du constructeur et la loi font toujours foi.',
  notice:
    "Ce résultat est une aide, établie d'après vos réponses. Il ne remplace ni la notice du constructeur, ni la loi, et n'engage ni les forces de l'ordre, ni le centre de contrôle technique, ni votre assureur. En cas de doute, demandez-leur avant de partir.",
  memory: 'Vos réponses restent dans ce navigateur : le site ne les reçoit jamais.',
  car: 'Votre voiture a-t-elle ceci ?',
  start: 'Commencer',
  position: (rank, count) => `Question ${rank} sur ${count}`,
  severalChoices: 'Plusieurs choix possibles',
  previous: 'Précédent',
  next: 'Suivant',
  later: 'Continuer, je corrigerai plus tard',
  readMore: 'En savoir plus',
  severities: { danger: 'Danger', important: 'Important', notice: 'À savoir' },
  insteadLabel: 'À la place :',
  resultTitle: 'Votre résultat',
  answeredOn: date => `D'après vos réponses du ${date}.`,
  toFix: 'Points à corriger',
  nothingToFix: "Aucun point à corriger d'après vos réponses.",
  toCheck: 'À vérifier',
  toCheckHelp:
    'Regardez ces points sur votre voiture et dans sa notice, puis revenez répondre à la question.',
  done: 'Déjà bien fait',
  review: 'Revoir la question',
  gearList: 'Préparer ma checklist',
  restart: 'Recommencer',
  questions: {
    sleepers: 'Qui dort dans la voiture ?',
    'air-for-three': "À trois ou plus, comment l'air entre-t-il la nuit ?",
    'bed-on-the-road': 'Pour rouler, que devient le lit ?',
    'heavy-loads': "Qu'est-ce qui tient les charges lourdes (batterie, eau, glacière) ?",
    overhead: "Qu'y a-t-il au-dessus des têtes ?",
    bench: 'La banquette et les ceintures ?',
    'front-seats': 'Les sièges avant ?',
    belts: 'En route, chacun a-t-il son siège et sa ceinture ?',
    bulkhead: 'Utilitaire : la cloison derrière les sièges ?',
    weight: 'Où est le poids ?',
    view: 'Au volant, que voyez-vous ?',
    'outside-load': 'Porte-vélo ou coffre extérieur : que cache-t-il ?',
    cooking: 'Où cuisinez-vous ?',
    warmth: 'Comment avez-vous chaud la nuit ?',
    air: "La nuit, comment l'air se renouvelle-t-il ?",
    carried: "Que transportez-vous dans l'habitacle ?",
    power: "D'où vient l'électricité ?",
    bodywork: 'La carrosserie et les papiers ?',
  },
  choices: {
    van: "Une cloison d'origine derrière les sièges : c'est un utilitaire",
    rack: 'Un porte-vélo ou un coffre extérieur',
    none: 'Aucun de ces choix',
    unsure: 'Je ne sais pas',
    'one-adult': 'Un adulte',
    'two-adults': 'Deux adultes',
    'adults-and-child': 'Des adultes et un enfant',
    'three-or-more': 'Trois personnes ou plus',
    I1: 'Un enfant seul',
    'wide-openings': 'Plusieurs ouvertures, plus larges',
    E9: 'Comme à deux',
    'mattress-stowed': 'Matelas ou mousse, rangé',
    'board-stowed':
      'Planche, sommier ou caisson, démonté et calé dans le coffre, banquette relevée',
    A1: 'Planche ou sommier laissé en place',
    A2: 'Caisson ou lit qui reste monté',
    straps: "Des sangles aux points d'arrimage",
    'nothing-heavy': 'Rien de lourd à bord',
    A3: 'Élastiques, tendeurs ou ficelle',
    A5: 'Rien',
    'nothing-rigid': 'Rien de rigide',
    A4: 'Une étagère, une table ou une planche',
    'bench-original': "D'origine, en place",
    'seats-removed': 'Sièges retirés comme la notice le prévoit',
    B1: 'Démontées hors de la notice',
    B3: 'Meuble ou lit fixé à leurs ancrages',
    'front-original': "D'origine, sans rien devant les airbags",
    B5: 'Siège démonté',
    B7: 'Housse ou équipement sur un airbag',
    B9: "Boucle en métal à l'appuie-tête",
    'belt-for-all': 'Oui, siège enfant compris',
    B10: 'Non',
    I2: 'Plus de place pour le siège enfant',
    'bulkhead-in-place': 'En place',
    B4: 'Retirée',
    'weight-low': 'En bas, réparti, sous le poids maximal de la carte grise',
    C1: 'En hauteur',
    C4: 'Toit chargé au-delà de la notice',
    C2: "D'un seul côté",
    C3: 'Loin derrière',
    C5: 'Au-dessus du poids maximal',
    'view-clear': 'Tout',
    'view-mirrors': "L'arrière est caché, mais les deux rétroviseurs extérieurs sont dégagés",
    D1: 'Pare-brise ou vitres avant teintés',
    D2: 'Arrière caché sans ces rétroviseurs',
    D3: 'Occultant qui ne se retire pas',
    D4: 'Un objet gêne le volant, les pédales ou le levier',
    'load-hides-nothing': 'Rien, et il ne dépasse pas',
    D6: 'La plaque ou les feux',
    D7: 'Il dépasse le gabarit permis',
    outside: 'Dehors',
    'cold-meals': 'Repas froids',
    electric: 'Appareil électrique adapté',
    E1: "Réchaud dans l'habitacle",
    E2: 'Réchaud sous le hayon ou dans un meuble en bois',
    bedding: 'Duvet, couvertures',
    'fitted-heater': 'Chauffage stationnaire posé par un professionnel',
    E3: 'Flamme ou poêle',
    E4: 'Moteur en marche',
    E5: 'Chauffage à carburant posé soi-même',
    F5: 'Couverture chauffante',
    'windows-ajar': 'Vitres entrouvertes',
    'roof-open': 'Toit ouvrant ouvert toute la nuit',
    E8: "Tout est fermé, ou les occultants bouchent l'air",
    'none-carried': 'Rien de tout cela',
    E6: 'Bouteille de gaz installée ou raccordée',
    E7: 'Carburant',
    E10: 'Groupe électrogène prévu dans la voiture ou contre elle',
    'no-power': "Pas d'installation",
    'power-station': 'Station électrique',
    'wired-battery': 'Batterie ajoutée, avec fusible et câbles adaptés',
    F1: 'Batterie sans fusible',
    F2: 'Convertisseur trop puissant pour la prise 12 V',
    F3: 'Câbles nus ou écrasés',
    untouched: 'Rien de percé, mêmes places que la carte grise',
    G1: 'Perçage ou meuble vissé',
    G4: 'Transformation sans réception',
    G5: 'Places changées',
  },
  points: {
    A1: {
      why: "Lors d'un choc, une planche ne plie pas : rien ne la retient, et elle traverse l'habitacle d'une seule pièce.",
      instead:
        'un matelas posé sur un pont de siège (un support souple qui comble le vide derrière les sièges) ; sinon, un plateau démontable, sanglé dans le coffre avant de rouler, banquette relevée.',
    },
    A2: {
      why: "Lors d'un choc, un bloc lourd laissé en place est projeté vers l'avant.",
      instead:
        'un caisson ou un lit qui se replie et se range dans le coffre avant de prendre la route, banquette relevée.',
    },
    A3: {
      why: "Lors d'un choc, une charge pèse plusieurs dizaines de fois son poids : un élastique ou une ficelle ne la retient pas.",
      instead:
        "des sangles d'arrimage attachées aux anneaux du coffre, la charge posée bas, contre la banquette relevée.",
    },
    A4: {
      why: "Lors d'un choc ou d'un freinage, un objet rigide en hauteur tombe ou part à hauteur des têtes.",
      instead:
        'le rigide et le lourd au plancher, contre les dossiers relevés ; sous le plafond, rien que du souple et du léger, dans un filet.',
    },
    A5: {
      why: "Lors d'un choc, une charge lourde et libre devient un projectile et peut faire céder les dossiers.",
      instead:
        "une place au plancher, contre les dossiers relevés, et des sangles aux points d'arrimage que donne la notice.",
    },
    B1: {
      why: "Le dossier relevé retient le chargement lors d'un choc, et une ceinture démontée ne protège plus personne.",
      instead:
        'garder la banquette et toutes les ceintures : la rabattre pour la nuit, la relever avant de rouler. Seuls les sièges que la notice dit amovibles se retirent.',
    },
    B3: {
      why: 'Ces ancrages sont prévus pour retenir une personne attachée, pas un meuble.',
      instead:
        "un lit posé, sanglé aux anneaux d'arrimage du coffre ; les ancrages des sièges et des ceintures ne servent qu'à eux.",
    },
    B4: {
      why: "Sans la cloison, plus rien ne sépare le chargement des sièges avant lors d'un choc.",
      instead:
        "garder la cloison d'origine, et arrimer chaque charge : la cloison ne remplace pas l'arrimage.",
    },
    B5: {
      why: "La voiture a été conçue et essayée avec ce siège, sa ceinture et ses airbags ; un meuble à sa place n'offre rien de tout cela.",
      instead:
        "garder le siège avant : l'avancer et l'incliner pour la nuit, le remettre en place avant de rouler.",
    },
    B7: {
      why: "Un airbag se gonfle en quelques millisecondes : ce qui se trouve devant lui est projeté, et une housse peut l'empêcher de sortir.",
      instead:
        "laisser libres les emplacements d'airbag que donne la notice, souvent marqués AIRBAG ou SRS, et retirer avant de rouler ce qui s'y trouve.",
    },
    B9: {
      why: "Lors d'un choc, une boucle en métal peut blesser la tête ou le cou.",
      instead: 'une sangle à boucle rapide en plastique.',
    },
    B10: {
      why: "Sans siège ni ceinture, un passager n'est retenu par rien. En France, chacun voyage assis sur un siège, ceinture attachée.",
      instead: "garder un siège et une ceinture par voyageur ; le lit ne sert qu'à l'arrêt.",
    },
    C1: {
      why: "Le lourd en hauteur rend la voiture plus sensible au renversement, en virage ou lors d'un écart.",
      instead: 'le lourd au plancher, le plus bas possible, contre les dossiers relevés.',
    },
    C2: {
      why: "Au freinage, une voiture chargée d'un seul côté tend à dévier.",
      instead: 'répartir la charge entre la gauche et la droite.',
    },
    C3: {
      why: "Le lourd loin derrière les roues arrière allège l'avant : la voiture se dirige moins bien.",
      instead: "ramener le lourd vers l'avant du coffre, au plancher, contre les dossiers relevés.",
    },
    C4: {
      why: 'Le toit porte une charge limitée, donnée par la notice, et tout ce poids en hauteur rend la voiture moins stable.',
      instead:
        'des barres prévues pour la voiture, et une charge, barres comprises, sous la limite de la notice.',
    },
    C5: {
      why: 'En France, dépasser le poids maximal inscrit sur la carte grise (le PTAC) est une infraction, et la voiture peut être immobilisée.',
      instead:
        'additionner passagers, aménagement, eau et bagages, puis alléger pour rester sous le poids maximal de la carte grise.',
    },
    D1: {
      why: "En France, c'est interdit : le pare-brise et les vitres avant laissent passer au moins 70 % de la lumière.",
      instead:
        'des vitres avant claires, et des occultants posés le soir, retirés avant de rouler ; seules les vitres arrière peuvent être teintées.',
    },
    D2: {
      why: "En France, le conducteur doit pouvoir surveiller la route vers l'arrière, quel que soit le chargement.",
      instead:
        'un aménagement sous le bas des vitres ; sinon, les deux rétroviseurs extérieurs bien dégagés.',
    },
    D3: {
      why: 'Un occultant (le cache qui obscurcit une vitre) crée un angle mort quand il reste en place pour conduire.',
      instead: 'des occultants qui se posent le soir et se retirent avant de prendre la route.',
    },
    D4: {
      why: 'Le conducteur ne peut plus freiner, tourner ou changer de vitesse librement.',
      instead:
        "un lit qui s'arrête derrière le siège du conducteur, pour garder le poste de conduite libre à tout moment.",
    },
    D6: {
      why: "En France, la plaque reste lisible et les feux arrière visibles, sous peine d'amende.",
      instead:
        'une plaque répétée et une rampe de feux, visibles derrière le porte-vélo ou le coffre.',
    },
    D7: {
      why: 'Un chargement trop long ou trop large peut heurter un passant, un cycliste ou une autre voiture.',
      instead:
        "en France, rien qui dépasse à l'avant, 3 m au plus à l'arrière, 2,55 m de large au plus, le tout solidement amarré.",
    },
    E1: {
      why: "Un réchaud allumé dans la voiture expose à l'incendie et au monoxyde de carbone, un gaz mortel et sans odeur.",
      instead:
        "une cuisine qui se sort et s'allume dehors ; à bord, une bouilloire électrique sur station électrique.",
    },
    E2: {
      why: 'Le bois, le matelas, la toile et les garnitures du hayon (la porte du coffre) peuvent prendre feu.',
      instead: 'un réchaud posé dehors, sur une table, à 1 m au moins de tout ce qui peut brûler.',
    },
    E3: {
      why: "Une flamme dans l'habitacle dégage du monoxyde de carbone, un gaz mortel qu'on ne sent pas venir.",
      instead: 'se chauffer par le couchage : duvet grand froid, bouillotte, tenue de nuit.',
    },
    E4: {
      why: "Dormir moteur allumé expose à une intoxication par les gaz d'échappement, surtout quand la neige bouche le pot.",
      instead:
        'se chauffer par le couchage, et prendre le courant de la nuit sur une station électrique.',
    },
    E5: {
      why: 'Une installation mal faite peut laisser fuir du monoxyde de carbone, un gaz mortel et sans odeur.',
      instead:
        'un chauffage posé et contrôlé par un spécialiste, avec un détecteur de monoxyde de carbone.',
    },
    E6: {
      why: "Le gaz est plus lourd que l'air : une fuite s'accumule au plancher et peut exploser.",
      instead: 'une bouteille branchée et utilisée dehors, jamais dans la voiture.',
    },
    E7: {
      why: "Les vapeurs d'essence s'accumulent dans un espace fermé et peuvent prendre feu.",
      instead: "ranger le carburant hors de l'habitacle, dans un contenant aéré.",
    },
    E8: {
      why: "Vitres fermées, l'air ne se renouvelle plus : le CO2 de la respiration s'accumule.",
      instead:
        "au moins une vitre entrouverte toute la nuit, de 1,5 cm au moins, avec des occultants qui laissent passer l'air.",
    },
    E9: {
      why: "À trois dans la voiture, l'air s'appauvrit bien plus vite qu'à deux.",
      instead:
        "les quatre vitres entrouvertes d'au moins 2 cm, ou deux vitres ouvertes d'au moins un tiers.",
    },
    E10: {
      why: 'Un groupe électrogène dégage du monoxyde de carbone, qui entre par les vitres entrouvertes.',
      instead: 'une station électrique, rechargée sur secteur, au panneau solaire ou en roulant.',
    },
    F1: {
      why: 'Sans fusible, un court-circuit fait chauffer les câbles et peut mettre le feu.',
      instead:
        'une station électrique portable, sans rien à câbler ; sinon, un câblage protégé par un fusible, confié à un professionnel.',
    },
    F2: {
      why: "Un convertisseur (il change le 12 V de la voiture en 230 V) trop puissant fait surchauffer la prise, avec un risque d'incendie.",
      instead:
        'un convertisseur sous la limite de la prise, donnée par la notice ; pour plus de puissance, une station électrique.',
    },
    F3: {
      why: 'Un câble abîmé peut faire un court-circuit et mettre le feu.',
      instead:
        'des câbles intacts, passés loin des portières et des glissières de siège, sur un circuit protégé par un fusible.',
    },
    F5: {
      why: 'Pliée ou coincée sous le matelas, une couverture chauffante peut surchauffer et prendre feu.',
      instead: 'un duvet grand froid et une bouillotte.',
    },
    G1: {
      why: "En France, un aménagement fixé relève d'une zone grise : l'assureur et le centre de contrôle technique peuvent l'apprécier différemment.",
      instead: 'un aménagement posé, sans rien de fixé, qui se retire en quelques minutes.',
    },
    G4: {
      why: "En France, une transformation notable demande une nouvelle réception (l'accord de la DREAL, l'administration des véhicules), puis la mise à jour de la carte grise.",
      instead:
        'un aménagement posé, qui ne transforme pas la voiture ; sinon, la demande de réception avant de rouler.',
    },
    G5: {
      why: 'En France, la carte grise dit le nombre de places, et un siège absent est relevé au contrôle technique.',
      instead: "garder les sièges, ou les remonter sur leurs ancrages d'origine.",
    },
    I1: {
      why: 'Seul dans la voiture, un enfant peut toucher aux commandes ou desserrer le frein à main.',
      instead: 'les enfants dorment avec un adulte.',
    },
    I2: {
      why: "Sans sa place et sa ceinture, le siège enfant ne retient plus l'enfant lors d'un choc.",
      instead: 'garder libre, avec sa ceinture, la place où se pose le siège enfant.',
    },
  },
};
