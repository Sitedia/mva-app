/**
 * The tool search-car-camping of the public MCP server (MCPP-04 to MCPP-08, DEC-295): the knowledge of the site for
 * a question of a reader of an assistant, without any model call. The assistant writes the answer; the tool gives the
 * material, the pages to read, the warnings in play, the situation, the measures of a car, and the gear of the author
 * with the address of the page of the site that shows it, never a partner link nor a price (MCPP-06).
 */
import { z } from 'zod';
import { ERROR_CODES, ProblemError, type AnchorNode, type RetrievedKnowledge } from '@mva/shared';
import { publishedProducts } from '../articles/published-products.js';
import { readArticleItems, readProductLinkCodesOfArticles } from '../firestore/articles.js';
import { readComplianceRules } from '../firestore/compliance-rules.js';
import { readShowrooms } from '../firestore/publications.js';
import { rulesInPlay, withArticles } from '../knowledge/compliance.js';
import { relevantKnowledge } from '../knowledge/judge-relevance.js';
import { retrieveKnowledge } from '../knowledge/retrieve-knowledge.js';
import { resultsOf } from '../operations/search-documents.js';
import { appendQuestionEvent, countOrRefuse } from '../readers/append-question-event.js';
import { hasPersonalData } from '../readers/has-personal-data.js';
import type { Reader } from '../readers/identify-reader.js';
import { SITE_URL } from '../site-addresses.js';

export const inputSchema = {
  question: z
    .string()
    .trim()
    .min(2)
    .max(300)
    .describe('The need of the reader, in their own words, in French or in English.'),
  vehicle: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional()
    .describe('The model of the car of the reader, when they gave it (« Dacia Duster 3 »).'),
};
export type SearchInput = { question: string; vehicle?: string | undefined };

// MCPP-06: every link to the site carries the code of the campaign of the application (campaigns.yaml of the corpus).
const CAMPAIGN = '?cf=gpt';
const TOP_K = 10;
const MAX_MATERIAL = 5;
const MAX_MATERIAL_CHARACTERS = 800;
const MAX_PAGES = 3;
const MAX_PRODUCTS = 3;
const NOTICE = "Les textes officiels, l'assureur et la notice du constructeur font foi.";
const SAFETY_NOTE = 'À transmettre au lecteur avec la réponse.';
// The measures of a vehicle sheet that a reader asks for (the properties of the corpus, in metres and litres).
const VEHICLE_MEASURES = [
  'bed_length_min',
  'bed_length_max',
  'headroom',
  'wheel_arch_width',
  'boot_volume',
  'seats',
  'removable_rear_seats',
  'body',
];

export type SearchAnswer = {
  answerMaterial: { page: string; url: string; chapter: string; text: string }[];
  pages: { title: string; url: string }[];
  safety: { warning: string; url: string | null; note: string }[];
  situation: {
    kept: string[];
    leftAside: { name: string; reason: string }[];
    askReader: string[];
  } | null;
  vehicle: { name: string; measures: Record<string, unknown> } | null;
  products: { name: string; use: string; url: string }[];
  notice: string;
  source: { name: string; url: string };
};

export function link(path: string): string {
  return `${SITE_URL}${path}${CAMPAIGN}`;
}

/** MCPP-05: counts the call, retrieves, writes the event, and builds the answer. */
export async function searchCarCamping(
  question: SearchInput,
  reader: Reader,
): Promise<SearchAnswer> {
  const startedAt = new Date();
  const queryText = question.vehicle
    ? `${question.question} (${question.vehicle})`
    : question.question;
  // CHAT-10: a question with personal data is neither counted nor kept, as a question of the chat.
  if (hasPersonalData(queryText)) throw new ProblemError(ERROR_CODES.QUESTION_PERSONAL_DATA);
  const record = {
    origin: 'MCP' as const,
    queryText,
    topK: TOP_K,
    maxReferences: MAX_MATERIAL,
    reader,
    startedAt,
  };
  await countOrRefuse(record);
  const retrieval = await retrieveKnowledge({
    queryText,
    topK: TOP_K,
    maxReferences: MAX_MATERIAL,
    nodeCutoffRatio: 0.2,
    chapterCutoffRatio: 0.3,
  });
  await appendQuestionEvent({
    ...record,
    anchors: retrieval.anchorScores,
    communities: retrieval.knowledge.communitySummaries.map(community => community.id),
    refused: null,
  });
  return buildAnswer(relevantKnowledge(retrieval), queryText);
}

async function buildAnswer(
  knowledge: RetrievedKnowledge,
  queryText: string,
): Promise<SearchAnswer> {
  const articleCodes = [...new Set(knowledge.rerankedChapters.map(chapter => chapter.document))];
  const anchors = knowledge.anchorNodes.map(node => node.code);
  const [items, results, safety, products] = await Promise.all([
    readArticleItems(articleCodes),
    resultsOf('fr', anchors),
    safetyOf(knowledge, queryText),
    productsOf(articleCodes),
  ]);
  const titles = new Map(items.map(item => [item.code, item.title]));
  return {
    answerMaterial: knowledge.rerankedChapters.slice(0, MAX_MATERIAL).map(chapter => ({
      page: titles.get(chapter.document) ?? chapter.document,
      url: link(`/guides-pratiques/${chapter.document}`),
      chapter: chapter.chapter,
      text: shorten(chapter.content, MAX_MATERIAL_CHARACTERS),
    })),
    pages: results
      .slice(0, MAX_PAGES)
      .map(result =>
        result.kind === 'document'
          ? { title: result.document.name, url: link(`/savoir/${result.document.code}`) }
          : { title: result.article.title, url: link(`/guides-pratiques/${result.article.code}`) },
      ),
    safety,
    situation: situationOf(knowledge),
    vehicle: vehicleOf(knowledge.anchorNodes),
    products,
    notice: NOTICE,
    source: {
      name: 'Ma Voiture Aménagée, par Cédric, concepteur de voitures aménagées',
      url: link('/'),
    },
  };
}

/**
 * MCPP-05, CONF-03: the warnings of the rules in play, word for word, with the page of their risk; the rules of
 * personal data stay out, they bind the answers of the site.
 */
async function safetyOf(
  knowledge: RetrievedKnowledge,
  queryText: string,
): Promise<SearchAnswer['safety']> {
  const stored = await readComplianceRules();
  const rules = rulesInPlay(stored?.rules ?? [], knowledge, queryText).filter(
    rule => rule.category !== 'rgpd',
  );
  const inPlay = await withArticles(rules);
  return inPlay.map(rule => ({
    warning: rule.warning,
    url: rule.articlePath ? link(`/guides-pratiques${rule.articlePath}`) : null,
    note: SAFETY_NOTE,
  }));
}

/** MCPP-06: the gear of the author linked in the pages of the material, with the page that shows it. */
async function productsOf(articleCodes: string[]): Promise<SearchAnswer['products']> {
  const [showrooms, linkedByArticle] = await Promise.all([
    readShowrooms('fr'),
    Promise.all(articleCodes.map(code => readProductLinkCodesOfArticles([code]))),
  ]);
  const published = publishedProducts(showrooms);
  const pairs = articleCodes.flatMap((code, index) =>
    (linkedByArticle[index] ?? []).map(productCode => ({
      code,
      product: published.get(productCode),
    })),
  );
  const found: SearchAnswer['products'] = [];
  const seen = new Set<string>();
  for (const { code, product } of pairs) {
    if (!product || seen.has(product.code)) continue;
    seen.add(product.code);
    found.push({
      name: product.label ?? product.name,
      use: product.phrase,
      url: link(`/guides-pratiques/${code}`),
    });
  }
  return found.slice(0, MAX_PRODUCTS);
}

/** FAC-03: the solutions kept and left aside for the situation read in the question, and what to ask the reader. */
function situationOf(knowledge: RetrievedKnowledge): SearchAnswer['situation'] {
  const sheet = knowledge.situation;
  if (!sheet) return null;
  const kept = sheet.retenus.map(solution => solution.nom);
  const leftAside = sheet.ecartes.map(solution => ({
    name: solution.nom,
    reason: solution.raison,
  }));
  const askReader = sheet.a_demander.map(precision => precision.precision);
  const isEmpty = kept.length + leftAside.length + askReader.length === 0;
  return isEmpty ? null : { kept, leftAside, askReader };
}

/** The measures of the first vehicle sheet among the anchors. */
function vehicleOf(anchors: AnchorNode[]): SearchAnswer['vehicle'] {
  const vehicle = anchors.find(node => node.type === 'vehicle');
  if (!vehicle) return null;
  const measures = Object.fromEntries(
    VEHICLE_MEASURES.filter(name => vehicle.properties[name] !== undefined).map(name => [
      name,
      vehicle.properties[name],
    ]),
  );
  return { name: vehicle.name, measures };
}

function shorten(text: string, limit: number): string {
  const cut = text.slice(0, limit);
  return text.length <= limit
    ? text
    : `${cut.slice(0, Math.max(cut.lastIndexOf(' '), limit - 40))}…`;
}

/** MCPP-05: the readable summary of the answer, for an assistant that reads the text only. */
export function summaryOf(answer: SearchAnswer): string {
  const lines = answer.answerMaterial.map(
    item => `- ${item.chapter} (${item.page}, ${item.url}) : ${item.text}`,
  );
  const safety = answer.safety.map(item => `- ${item.warning}${item.url ? ` (${item.url})` : ''}`);
  const pages = answer.pages.map(page => `- ${page.title} : ${page.url}`);
  return [
    ...(lines.length > 0
      ? ['Matière de Ma Voiture Aménagée :', ...lines]
      : ["Ma Voiture Aménagée n'a rien sur cette question."]),
    ...(safety.length > 0 ? [`Mises en garde (${SAFETY_NOTE.toLowerCase()}) :`, ...safety] : []),
    ...(pages.length > 0 ? ['Pages à lire :', ...pages] : []),
    answer.notice,
  ].join('\n');
}
