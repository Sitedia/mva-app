/**
 * The text of `/llms.txt` (SEO-07, DEC-361), after the convention of llmstxt.org: what the site is, its sheets in the
 * order of the path of the reader (DEC-243), each with its description, then its other sections and its languages.
 * Google Search doesn't read it; the assistants that look for it find the site summed up, in French. The size of the
 * knowledge is the one counted by the corpus at its publication (DEC-237), never written by hand.
 */
import { FOREIGN_LANGUAGES, type ArticleItem } from '@mva/shared';
import { frenchNumber, type KnowledgeSize } from '@/components/chat/french-number';
import { LANGUAGE_NAMES } from '@/languages/languages';
import { PATHS, articlePath } from '@/navigation/paths';
import { markdownPath } from './markdown-path';

export function llmsText(
  siteUrl: string,
  sheets: ArticleItem[],
  knowledge: KnowledgeSize | null,
): string {
  const size = knowledge
    ? ` Il s'appuie sur une base de connaissances de ${frenchNumber(knowledge.concepts)} notions et ${frenchNumber(knowledge.relations)} relations, enrichie chaque jour.`
    : '';
  return [
    '# Ma Voiture Aménagée',
    '',
    `> Dormir et voyager en voiture aménagée en France métropolitaine (citadines, breaks, ludospaces), sans rien fixer dans la voiture : ${sheets.length} fiches pratiques de Cédric, concepteur de voitures aménagées, tirées de ses road trips.`,
    '',
    `Le site est en français, traduit dans sept autres langues.${size} Les textes officiels, l'assureur et la notice du constructeur font foi.`,
    '',
    "Chaque fiche pratique, chaque fiche véhicule et chaque leçon a sa version Markdown, à son adresse suivie de `.md` ; une requête `Accept: text/markdown` à l'adresse de la page la reçoit aussi.",
    '',
    '## Fiches pratiques',
    '',
    ...sheets.map(sheet => {
      const rank = sheet.order ? `${sheet.order}. ` : '';
      const page = `${siteUrl}${articlePath(sheet.code)}`;
      return `- [${rank}${sheet.title}](${page}): ${sheet.description} ([Markdown](${markdownPath(page)}))`;
    }),
    '',
    '## Pour aller plus loin',
    '',
    `- [Fiches véhicules](${siteUrl}${PATHS.vehicles}): l'aménagement de chaque modèle de voiture, ses mesures et leurs sources`,
    `- [Base de connaissances](${siteUrl}${PATHS.documents}): les leçons, les témoignages de voyageurs et les vécus de l'auteur, par thème`,
    `- [Études de cas pratiques](${siteUrl}${PATHS.studies}): la voiture aménagée d'un voyageur, vue dans sa vidéo : ce qui inspire, ce qui s'adapte, ce qui n'est pas à reproduire`,
    `- [Road trips](${siteUrl}${PATHS.roadtrips}): les voyages de l'auteur, en photos`,
    `- [Qui suis-je ?](${siteUrl}${PATHS.about}): l'auteur, sa façon de voyager, et comment le site est fait`,
    '',
    '## Pour les assistants IA',
    '',
    `- [Serveur MCP public](${siteUrl}/mcp): la base de connaissances du site, interrogée en direct par l'outil de recherche \`search-car-camping\``,
    `- [Application ChatGPT](${siteUrl}${PATHS.chatGptApplication}): « Ma Voiture Aménagée » dans ChatGPT, par ce même serveur`,
    '',
    '## Autres langues',
    '',
    ...FOREIGN_LANGUAGES.map(language => `- [${LANGUAGE_NAMES[language]}](${siteUrl}/${language})`),
    '',
  ].join('\n');
}
