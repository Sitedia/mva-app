/**
 * The text of the legal pages (SITE-03, SITE-04), in French, as Markdown.
 */

export type LegalPage = { title: string; description: string; updated: string; body: string };

const UPDATED = 'Dernière mise à jour : 2 janvier 2027';

export const LEGAL_NOTICE: LegalPage = {
  title: 'Mentions légales',
  description: "L'éditeur, l'hébergeur et les liens partenaires de Ma Voiture Aménagée.",
  updated: '2026-11-14',
  body: `
## Éditeur du site

Ma Voiture Aménagée (https://ma-voiture-amenagee.fr) est un blog personnel, édité par Cédric, à titre personnel et non professionnel.

Conformément à l'article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique, l'éditeur, personne physique agissant à titre non professionnel, a communiqué ses éléments d'identification à l'hébergeur et ne les publie pas.

Directeur de la publication : Cédric. Pour toute question, écrivez par la page [Contact](/contact).

## Hébergeur

Le site est hébergé dans l'Union européenne par Google Cloud EMEA Limited, 70 Sir John Rogerson's Quay, Dublin 2, Irlande (Firebase App Hosting et Google Cloud).

## Liens partenaires

En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.

Les liens vers Amazon sont des liens partenaires, signalés par la mention « Lien partenaire, peut générer une commission ». Si vous achetez après avoir cliqué sur l'un d'eux, l'éditeur peut recevoir une commission, sans surcoût pour vous. Un lien vers une autre enseigne, comme Decathlon, est un simple lien, sans commission. Les produits présentés sont choisis par l'éditeur pour leur usage en voiture aménagée ; le choix n'est jamais payé par une marque.

## L'application pour ChatGPT

L'éditeur, les conditions d'utilisation et la confidentialité de l'application Ma Voiture Aménagée dans ChatGPT sont sur leur propre page : [L'application Ma Voiture Aménagée dans ChatGPT](/application-chatgpt).

## Propriété intellectuelle

Les articles, les textes, le logo et les images du site sont protégés par le droit d'auteur. Leur reproduction, totale ou partielle, demande l'accord préalable de l'éditeur. Une courte citation reste libre, avec un lien vers l'article cité.
`,
};

export const PRIVACY: LegalPage = {
  title: 'Confidentialité',
  description: 'Ce que Ma Voiture Aménagée conserve, pourquoi et combien de temps.',
  updated: UPDATED,
  body: `
## En bref

Le site se lit sans compte, n'affiche pas de publicité et ne charge Google Analytics qu'avec votre accord. Il mesure lui-même sa fréquentation, de façon anonyme, dans le cadre que la CNIL exempte de consentement ; vous pouvez la refuser en bas de cette page. Il compte aussi ses visites avec PostHog : de façon anonyme et sans cookie, et, avec votre accord seulement, en détail (voir « Les statistiques des visites »). Le responsable du traitement est l'éditeur du site.

## Les questions à l'assistant et les recherches

Quand vous posez une question à l'assistant ou faites une recherche, le site conserve le texte de la question et les articles trouvés, pendant 12 mois. Ils servent à compter les questions de la journée, à garder l'historique de vos questions, à suivre la qualité du service, à mener un audit en cas de problème et à écrire les articles qui manquent. Votre adresse IP n'est jamais conservée : sans compte, la question est liée à une empreinte de votre adresse, renouvelée chaque jour, qui ne permet pas de la retrouver.

Chaque réponse est aussi conservée 12 mois, avec la question, telle qu'elle a été rédigée, pour votre historique, la qualité du service et les audits. Elle n'est jamais publiée ni réutilisée comme source du site. Votre espace liste les questions posées en étant connecté.

Les réponses sont rédigées par Gemini, le modèle d'intelligence artificielle de Google, sur Vertex AI, dans l'Union européenne. Votre question lui est transmise avec des extraits des articles, sans l'identifiant de votre compte ; Google ne s'en sert pas pour entraîner ses modèles. N'écrivez aucune donnée personnelle dans vos questions.

Ce traitement repose sur l'intérêt légitime de l'éditeur à répondre aux questions des visiteurs et à protéger le service contre les abus.

## Les messages à l'auteur

Quand vous écrivez par la page « Contact », le site conserve le sujet, votre message, votre adresse e-mail, votre nom si vous le donnez et la langue de la page, pendant 12 mois, puis les efface. Ils servent seulement à vous répondre, avec votre accord, que vous pouvez retirer à tout moment en écrivant de la même façon. Ils ne sont jamais utilisés pour de la publicité, ni transmis à un tiers, ni donnés à l'assistant.

## Les comptes

Un compte gratuit permet de poser plus de questions par jour. Il est géré par Firebase Authentication, un service de Google, qui garde votre adresse e-mail, votre mot de passe sous une forme qui ne permet pas de le retrouver ou le lien avec votre compte Google, et les dates de création et de connexion. Sur la page de connexion seulement, un script de Google (Google Identity Services) vous propose de continuer avec le compte Google de votre navigateur ; Google reçoit alors l'adresse de votre appareil, comme pour toute page qu'il sert.

Une fois connecté, le site dépose un cookie de session, \`__session\`, pour 14 jours au plus ; « Se déconnecter » l'efface. « Supprimer mon compte », sur la page de votre compte, efface votre compte et le texte de vos réponses, retire son identifiant de vos questions et de vos avis, et efface vos commentaires.

## Les avis

Les notes et les commentaires n'existent plus depuis décembre 2026. Ceux déjà donnés s'effacent 12 mois après leur date, ou perdent votre identifiant et leur commentaire dès que vous supprimez votre compte. Ils n'ont jamais été publiés sur le site.

## Le choix de l'apparence

Le cookie \`theme\` garde le mode clair ou sombre que vous avez choisi, pendant un an. Il ne sert qu'à cela. Le cookie \`language\` garde, pendant un an, la langue que vous avez choisie dans le sélecteur des langues ; il ne sert qu'à ouvrir l'accueil dans cette langue. Le cookie \`annonces-fermees\` garde les annonces du bandeau en haut des pages que vous avez déjà vues, jusqu'à la fin de chacune ; il ne sert qu'à ne plus vous les montrer. Le cookie \`ma-liste\` garde pendant un an ce que vous avez coché et choisi dans « Ma checklist », et les observations que vous y avez écrites ; il ne sert qu'à vous rendre votre liste à la visite suivante, le site n'en garde aucune copie, et « Réinitialiser », au-dessus de la liste, l'efface.

Vos réponses à [Vérifier mon aménagement](/verifier-mon-amenagement), et leur date, restent dans votre navigateur (\`mva.layout-check\`) : elles ne servent qu'à vous rendre votre résultat, le site ne les reçoit jamais, et « Recommencer », au bas de la page, les efface.

## Les traceurs du site

Le site ne dépose que des traceurs exemptés de consentement, chacun pour un seul rôle :

- **Connexion :** le cookie \`__session\`, posé seulement quand vous vous connectez (voir « Les comptes »).
- **Sécurité :** la limite du nombre de questions et de mesures par adresse, et les journaux techniques du serveur, gardés de 6 à 12 mois.
- **Préférences :** les cookies \`theme\`, \`language\`, \`annonces-fermees\` et \`ma-liste\`, et votre choix sur la mesure (\`mva.measure\`), vos réponses (\`mva.layout-check\`), et deux marques sans date ni identifiant (\`mva.session\`, \`mva.revisit\`) qui disent si vous êtes déjà venu, pour que votre navigateur ne propose d'installer le site qu'à partir de la seconde visite.
- **Mesure d'audience :** les identifiants \`mva.visitor\` et \`mva.visit\` (voir « La mesure d'audience »).

Avec votre accord seulement, les cookies et le stockage de PostHog, et les cookies de Google Analytics (\`_ga\`, \`_ga_<identifiant>\`), pour les statistiques des visites (voir « Les statistiques des visites »). Sans votre accord, PostHog ne garde dans votre navigateur que ce choix. Votre choix est gardé 6 mois dans votre navigateur (\`mva.consent\`), puis redemandé ; le lien « Gérer les cookies », en bas de cette page, permet de le changer à tout moment.

## L'application pour ChatGPT

L'application Ma Voiture Aménagée dans ChatGPT a ses propres conditions et sa propre politique de confidentialité : [L'application Ma Voiture Aménagée dans ChatGPT](/application-chatgpt).

## Vos droits

Vous pouvez demander l'accès à vos données, leur rectification ou leur effacement en écrivant par la page [Contact](/contact), et adresser une réclamation à la CNIL (https://www.cnil.fr).

## La mesure d'audience

Le site compte lui-même ses visites, pour une seule raison : savoir quelles pages sont lues et jusqu'où, pour les améliorer. Ces chiffres ne servent jamais à la publicité, ne sont jamais transmis à un tiers ni croisés avec une autre source, et ne forment aucun profil : ils ne sont lus que sous forme de totaux.

Pour chaque page vue, votre navigateur envoie au site : l'adresse de la page, la page précédente de la visite, le domaine du site d'où vous venez (sans l'adresse complète de sa page), les paramètres de campagne de l'adresse (\`utm_…\` et le code court \`cf\` d'une carte de visite ou d'une application, le même pour tous ceux qui l'utilisent ; les autres, comme \`gclid\`, sont retirés avant l'envoi), le type d'appareil, la famille du navigateur, une largeur d'écran approximative, le temps de lecture active, jusqu'où vous avez lu, les parties de la page lues, les listes de « Kits pour s'équiper » montrées et restées à l'écran, l'ouverture du menu d'un produit cité dans le texte et les clics sur les liens du site, des produits et des listes. Aucun texte que vous écrivez n'est envoyé, et votre adresse IP n'est jamais conservée : elle ne sert, sur le moment, qu'à limiter le nombre d'envois.

Votre navigateur garde un identifiant tiré au hasard, propre à ce site (\`mva.visitor\`, dans son stockage local), pendant 13 mois au plus à partir de sa création, sans jamais être prolongé, et un identifiant de visite (\`mva.visit\`) jusqu'à la fermeture de l'onglet ou 30 minutes sans activité. Connecté ou non, vous êtes compté de la même façon : la mesure n'est jamais reliée à votre compte. Les mesures sont conservées 25 mois au plus, puis effacées.

Vous pouvez refuser la mesure avec le bouton ci-dessous : votre navigateur retient ce choix (\`mva.measure\`) et n'envoie plus rien. Si votre navigateur envoie le signal *Global Privacy Control*, il vaut refus, sans autre démarche.

## Les statistiques des visites

Si vous acceptez « Statistiques des visites » (bouton « Accepter », ou « Choisir »), le site active PostHog, un outil de statistiques hébergé dans l'Union européenne et appelé par l'adresse du site. Il enregistre les pages vues et le parcours sur le site, dont un enregistrement de la navigation (défilement, clics), pour comprendre où les pages vous perdent. Tout ce que vous écrivez y est masqué. Les mesures du site décrites ci-dessus lui sont aussi transmises, sans leurs identifiants. Sans votre accord, PostHog compte seulement votre visite, de façon anonyme : il ne dépose aucun cookie, ne garde dans votre navigateur que votre choix, n'enregistre pas la navigation et ne vous reconnaît pas d'un jour à l'autre (il compte les visiteurs par une empreinte calculée sur ses serveurs, renouvelée chaque jour). Avec ou sans cet accord, PostHog reçoit aussi les erreurs techniques des pages (le message de l'erreur, la page, le navigateur), pour les corriger. Vous pouvez retirer votre accord avec « Gérer les cookies », en bas de cette page, et l'enregistrement s'arrête aussitôt. Le bouton « Ne pas mesurer mes visites », ci-dessus, arrête aussi ce comptage anonyme, et le signal *Global Privacy Control* vaut refus de l'un et de l'autre.

Avec le même accord, le site charge aussi Google Analytics, l'outil de statistiques de Google (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlande), qu'il n'appelle jamais sans cet accord. Google Analytics reçoit les pages vues, le défilement, les clics vers d'autres sites, dont les liens des produits, le site d'où vous venez, le type d'appareil et une localisation approximative tirée de l'adresse IP, qu'il ne conserve pas. Il dépose les cookies \`_ga\` et \`_ga_<identifiant>\`, gardés 13 mois au plus, et ses données sont conservées 14 mois. Le site n'y active ni les signaux Google ni la publicité personnalisée : il s'en sert seulement pour compter ses visites, savoir d'où elles viennent, avec la Search Console et Google Ads, et améliorer ses pages. Google peut traiter ces données aux États-Unis, dans le cadre du Data Privacy Framework entre l'Union européenne et les États-Unis. Si vous retirez votre accord avec « Gérer les cookies », Google Analytics s'arrête aussitôt et ses cookies sont effacés ; le signal *Global Privacy Control* l'empêche aussi de se charger.

## Google AdSense

Le site prépare l'affichage de publicités et charge pour cela le script de Google AdSense (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlande). Google reçoit alors l'adresse IP de votre appareil et celle de la page, comme pour tout fichier qu'il sert. Aucune publicité n'est demandée ni affichée pour l'instant, et le script n'est pas chargé si votre navigateur envoie le signal *Global Privacy Control*. Avant toute publicité, votre accord vous sera demandé.
`,
};

/**
 * MCPP-09, DEC-298: the terms and the privacy notice of the application « Ma Voiture Aménagée » in ChatGPT. The only
 * page that names the editor in full, at the request of the author, and kept out of the search engines (noindex).
 */
export const CHATGPT_APPLICATION: LegalPage = {
  title: "L'application Ma Voiture Aménagée dans ChatGPT",
  description:
    "Éditeur, conditions d'utilisation et confidentialité de l'application Ma Voiture Aménagée pour ChatGPT.",
  updated: 'Dernière mise à jour : 23 décembre 2026',
  body: `
## Éditeur

L'application « Ma Voiture Aménagée » pour ChatGPT et le site https://ma-voiture-amenagee.fr sont édités à titre personnel et non professionnel par Cédric Lassauvetat, directeur de la publication.

Pour toute question, écrivez par la page [Contact](/contact).

Hébergement : Google Cloud EMEA Limited, 70 Sir John Rogerson's Quay, Dublin 2, Irlande (Union européenne).

## Ce que fait l'application

L'application permet à ChatGPT de consulter la base de connaissances de Ma Voiture Aménagée (dormir et voyager en voiture aménagée en France métropolitaine) pour répondre à vos questions. Elle ne fait que lire : elle n'écrit, n'achète et ne publie rien en votre nom. Elle renvoie à ChatGPT des extraits des fiches du site, les mises en garde de sécurité et de réglementation qui s'appliquent, les mesures d'un modèle de voiture et le matériel de l'auteur, avec l'adresse des pages du site. Elle ne contient aucun lien d'affiliation ni aucun prix.

## Conditions d'utilisation

L'application est réservée aux personnes de 13 ans et plus. Elle est gratuite, dans la limite de 100 questions par jour et par compte, et d'un plafond quotidien commun à tous les utilisateurs ; au-delà, elle refuse la question jusqu'au lendemain.

Les informations de la base sont écrites par un passionné, pour inspirer : elles peuvent contenir des erreurs ou être dépassées. Les textes officiels, l'assureur et la notice du constructeur font foi, et chacun reste responsable de ses choix. La réponse que vous lisez est rédigée par ChatGPT, sous la responsabilité d'OpenAI, à partir de ces informations : l'éditeur ne contrôle pas sa rédaction. Les mises en garde de sécurité transmises par l'application sont à lire avec attention.

L'application peut être modifiée, suspendue ou retirée à tout moment. Toute utilisation abusive (appels automatisés en masse, contournement des limites) peut entraîner le blocage du compte. Les textes de la base sont protégés par le droit d'auteur : leur reproduction demande l'accord de l'éditeur, comme pour le site.

## Les données traitées

Pour vous connecter à l'application, ChatGPT vous demande de vous identifier par votre compte Google, au moyen du service d'authentification Auth0 (Okta), hébergé dans l'Union européenne. L'application ne reçoit de cette connexion qu'un identifiant de compte, sans votre nom ni votre adresse e-mail ; Auth0 conserve votre adresse e-mail et les dates de connexion, selon sa propre politique de confidentialité.

À chaque question, l'application conserve pendant 12 mois le texte de la question telle que ChatGPT la lui transmet, les pages trouvées et l'identifiant de votre compte. Elle s'en sert pour compter vos questions de la journée, suivre la qualité du service, mener un audit en cas de problème et écrire les pages qui manquent. Elle ne reçoit ni votre conversation avec ChatGPT, ni votre adresse IP, ni aucune autre donnée de votre compte OpenAI. Aucun modèle d'intelligence artificielle n'est appelé par l'application : la recherche dans la base se fait sans transmettre votre question à un tiers. Ces données ne sont jamais vendues, ni utilisées pour la publicité, ni croisées avec la mesure d'audience du site.

N'écrivez aucune donnée personnelle dans vos questions. Ce traitement repose sur l'intérêt légitime de l'éditeur à répondre aux questions et à protéger le service contre les abus. ChatGPT est un service d'OpenAI, qui traite vos conversations selon sa propre politique de confidentialité.

## Vos droits

Vous pouvez demander l'accès à vos données, leur rectification ou leur effacement, et la suppression de votre compte de l'application (votre compte Auth0 et l'identifiant attaché à vos questions), en écrivant par la page [Contact](/contact) ; la demande est traitée sous un mois ; vous pouvez aussi déconnecter l'application dans les réglages de ChatGPT. Vous pouvez adresser une réclamation à la CNIL (https://www.cnil.fr).

Pour le site lui-même, voir la page Confidentialité (https://ma-voiture-amenagee.fr/confidentialite).
`,
};
