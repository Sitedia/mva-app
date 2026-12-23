/**
 * What every Markdown version says after its title, the same on each page (SEO-10, DEC-390): the rules of the safety sign
 * with their reason and outside sources, then the philosophy of the site. An assistant that reads one page only knows
 * them. The names of the sources stay in French, as in the panels « Sources ».
 */
import type { Language } from '@mva/shared';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import type { Messages } from '@/messages/fr';

type RuleId = keyof Messages['safetySign']['rules'];

const RULES: readonly RuleId[] = ['windows', 'engine', 'fire', 'heater', 'wood'];

const SOURCES = [
  'Université technique du Danemark (DTU), aération de la chambre, CO2 et sommeil : https://dtu.dk/english/newsarchive/2023/05/ventilate-your-bedroom-at-night-you-perform-better-the-next-day',
  'Santé publique France, Monoxyde de carbone : https://www.santepubliquefrance.fr/exposition-a-des-substances-chimiques/monoxyde-de-carbone',
  "Manuel MSD, Intoxication par le monoxyde de carbone (moteurs, pot d'échappement bouché par la neige) : https://www.msdmanuals.com/fr/accueil/l%C3%A9sions-et-intoxications/intoxication/intoxication-par-le-monoxyde-de-carbone",
  'Ministère de la Transition écologique, Intoxication au monoxyde de carbone, 5 bons gestes : https://www.ecologie.gouv.fr/actualites/intoxication-monoxyde-carbone-5-bons-gestes-adopter-sen-proteger',
  "ADAC, crash test d'un camping-car à 56 km/h (2020, en allemand) : https://www.adac.de/reise-freizeit/ratgeber/tests/wohnmobil-crashtest/",
];

export function siteRules(siteUrl: string, language: Language): string {
  const { safetySign, markdown, method } = messagesOf(language);
  const rules = RULES.map(
    rule => `- ${markdown.label(safetySign.rules[rule])}${markdown.safetyReasons[rule]}`,
  );
  const about = `[${method.link}](${siteUrl}${staticPathOf(language, 'about')})`;
  return [
    `## ${safetySign.title}`,
    markdown.safetyIntro,
    rules.join('\n'),
    markdown.safetySources,
    SOURCES.map(source => `- ${source}`).join('\n'),
    `## ${markdown.philosophyTitle}`,
    markdown.philosophyIntro,
    [...markdown.philosophy, about].map(line => `- ${line}`).join('\n'),
  ].join('\n\n');
}
