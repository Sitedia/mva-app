/**
 * The command ask-question: the chat answers one question from the knowledge of the corpus (CHAT-01 to CHAT-11), and
 * keeps the answer in the journal, for the reader and for audits (ANS-01 to ANS-03). A message of the conversation under
 * an article (CONV-01 to CONV-06, DEC-231) is answered with the article, its opener, and the earlier turns as context.
 */
import { randomBytes } from 'node:crypto';
import { logger } from 'firebase-functions';
import {
  frenchCodeOf,
  askQuestionInput,
  ERROR_CODES,
  shopOf,
  MAX_PAGE_SELECTIONS,
  ProblemError,
  type AskQuestionAnswer,
  type PublishedSelection,
  type SelectionItem,
  type SelectionProduct,
  type AskQuestionInput,
  type QuoteBlock,
  type RerankedChapter,
  type RetrievedKnowledge,
  type ComplianceCheck,
  type Language,
  type AnswerVideo,
  type ContentLanguage,
} from '@mva/shared';
import {
  productInLanguage,
  selectionInLanguage,
  translatedSlugs,
  warningInLanguage,
} from '../articles/in-language.js';
import { readTranslationPublication } from '../firestore/translations.js';
import { readContextPage } from '../articles/context-page.js';
import { generateJson } from '../clients/gemini.js';
import { appendAnswer, readAnswers, type StoredAnswer } from '../firestore/answers.js';
import { appendEvent } from '../firestore/events.js';
import { readComplianceRules } from '../firestore/compliance-rules.js';
import {
  readArticleItemsOfEntities,
  readChaptersOfArticles,
  readProductLinkCodesOfArticles,
} from '../firestore/articles.js';
import type { Caller } from '../http/operation.js';
import {
  buildChatPrompt,
  CHAT_ANSWER_JSON_SCHEMA,
  CHAT_INSTRUCTIONS,
  CHAT_PROMPT_VERSION,
  chatAnswerSchema,
  CONVERSATION_INSTRUCTIONS,
  CONVERSATION_PROMPT_VERSION,
  languageInstructions,
  type ConversationContext,
} from '../knowledge/chat-prompt.js';
import { withSiteLinks } from '../knowledge/site-links.js';
import { hasMangledText } from '../knowledge/mangled-text.js';
import { retrieveForChat } from '../knowledge/retrieve-for-chat.js';
import { externalSourcesOf } from '../knowledge/external-sources.js';
import type { Retrieval } from '../knowledge/retrieve-knowledge.js';
import {
  checkAnswer,
  complianceSection,
  rulesInPlay,
  withArticles,
} from '../knowledge/compliance.js';
import { photosInLanguage, readPhotosOfEntities, type StoredPhoto } from '../firestore/photos.js';
import { readVideoPagesShowing } from '../firestore/documents.js';
import { readShowrooms } from '../firestore/publications.js';
import { publishedProducts } from '../articles/published-products.js';
import { selectionItemsOf } from '../articles/selection-items.js';
import {
  appendQuestionEvent,
  countOrRefuse,
  type QuestionRecord,
} from '../readers/append-question-event.js';
import { hasPersonalData } from '../readers/has-personal-data.js';
import { addDays } from '../readers/day-in-france.js';
import { identifyReader } from '../readers/identify-reader.js';
import { releaseQuota } from '../readers/use-quota.js';
import { settings } from '../settings.js';
import { toArticleItem } from './list-articles.js';
import { toPhotoItem } from './list-roadtrips.js';

export const inputSchema = askQuestionInput;

const TOP_K = 10;
const MAX_REFERENCES = 20;
// CHAT-07: the products are the revenue of the site, so an answer may show many of them.
const MAX_PRODUCTS = 50;
// CHAT-07, DEC-146: the products linked to the anchors complete the choice of the model up to this number.
const LINKED_PRODUCTS = 12;
// CHAT-29: an answer shows at most this many quotes, so that they illustrate it without burying it.
const MAX_TESTIMONIES = 2;
// CHAT-32: an answer shows at most this many photos.
const MAX_PHOTOS = 2;
// VIDEO-05, DEC-359: an answer recommends one video of the author at most.
const MAX_VIDEOS = 1;
// CONV-04, DEC-231, DEC-254, DEC-266: a message of a conversation puts forward one kit or one product at most, so that
// it stays light; a second way is proposed in its closing question.
const MAX_CONVERSATION_TILES = 1;

type Answered = Omit<
  AskQuestionAnswer,
  'answerId' | 'photos' | 'videos' | 'selections' | 'isUnanswered'
>;

/** CONF-08: who asked the question of a refused answer: a reader, or the compliance bench. */
export type ChatOrigin = 'SITE' | 'ADMIN';

export const COMPLIANCE_REFUSED_EVENT = 'ChatComplianceRefusedEvent';
/** GAP-01, DEC-237: what the reader expected and the knowledge lacked, read by the corpus (site_questions.py). */
export const KNOWLEDGE_GAP_EVENT = 'KnowledgeGapEvent';

export async function execute(input: AskQuestionInput, caller: Caller): Promise<AskQuestionAnswer> {
  // CHAT-10: refused before the quota and the journal, so that it is neither counted nor kept.
  if (hasPersonalData(input.question)) throw new ProblemError(ERROR_CODES.QUESTION_PERSONAL_DATA);
  const startedAt = new Date();
  const reader = await identifyReader(caller, startedAt);
  const conversation = await readConversation(input, reader.id);
  const queryText = conversation
    ? conversationQuery(conversation, input.question)
    : await questionInContext(input);
  const record: Omit<QuestionRecord, 'anchors' | 'communities' | 'refused'> = {
    origin: 'CHAT',
    queryText,
    topK: TOP_K,
    maxReferences: MAX_REFERENCES,
    reader,
    startedAt,
    followUp: input.followUp === true,
  };
  await countOrRefuse(record);
  const retrieval = await retrieveForChat(
    {
      queryText,
      topK: TOP_K,
      maxReferences: MAX_REFERENCES,
      nodeCutoffRatio: 0.2,
      chapterCutoffRatio: 0.3,
    },
    // FAC-07: the situation of the whole conversation, and the decisions still open.
    conversation
      ? {
          questions: conversation.turns.map(turn => turn.question),
          decisions: conversation.decisions,
        }
      : undefined,
  );
  const anchors = retrieval.anchorScores.map(anchor => anchor.code);
  // CHAT-35: the lists are known before the generation, so that the text may name them. CONV-04: in a conversation,
  // the lists of the entities of the article come first, and none already put forward comes back. DEC-254: the
  // products that the anchors use bring the lists that hold them.
  const { showrooms, selections: listed } = await readAnswerLists([
    ...(conversation ? conversation.entities : []),
    ...anchors,
    ...linkedProducts(retrieval),
  ]);
  const selections = conversation
    ? listed.filter(selection => !conversation.shown.includes(selection.code))
    : listed;
  const answered = await composeAnswer(
    conversation ? input.question : queryText,
    retrieval,
    'SITE',
    startedAt,
    { showrooms, selections },
    conversation,
    input.lighterModel === true,
    input.language ?? 'fr',
    reader.id,
  );
  // CHAT-08, DEC-259: Google refused the model for its quota, no answer was written: the question gives its unit back,
  // so that the page may ask it again with the lighter model without counting it twice.
  if (
    'refused' in answered &&
    answered.refused.definition.code === ERROR_CODES.CONVERSATION_MODEL_QUOTA_EXCEEDED.code
  ) {
    await releaseQuota(reader, 'CHAT', startedAt);
  }
  const eventPosition = await appendQuestionEvent({
    ...record,
    anchors: retrieval.anchorScores,
    communities: retrieval.knowledge.communitySummaries.map(community => community.id),
    refused: 'refused' in answered ? answered.refused.definition.code : null,
  });
  if ('refused' in answered) throw answered.refused;
  // CONV-04: in a conversation, the kits that the model chose, else every list that serves the anchors (CHAT-34).
  const chosenSelections = conversation
    ? answered.kitCodes.flatMap(code => selections.filter(selection => selection.code === code))
    : selections;
  // TRANS-07: on a page in another language, the products, kits and warnings of the answer in that language.
  const {
    warnings,
    products,
    selections: shownSelections,
  } = await inLanguage(answered, chosenSelections, input.language ?? 'fr');
  const [testimonies, photos, videos] = await Promise.all([
    // CONV-03: a message of a conversation shows no quote: the page has its own.
    conversation ? [] : readTestimonies(retrieval.knowledge.rerankedChapters),
    // DEC-359: Léo shows the photos and the videos of the author in a conversation too, each once.
    readAnswerPhotos(anchors, conversation?.shown ?? [], input.language ?? 'fr'),
    readAnswerVideos(input.language ?? 'fr', anchors, conversation),
  ]);
  // ANS-02: 128 random bits, so that the link of an answer can't be guessed.
  const answerId = randomBytes(16).toString('base64url');
  await appendAnswer({
    id: answerId,
    title: answered.title,
    answer: answered.answer,
    sources: answered.sources.map(item => item.code),
    externalSources: answered.externalSources,
    products: answered.products.map(item => item.code),
    followUps: answered.followUps,
    ...(answered.nextQuestion && { nextQuestion: answered.nextQuestion }),
    ...(answered.replies.length > 0 && { replies: answered.replies }),
    decisions: (retrieval.knowledge.situation?.decisions ?? []).map(decision => decision.code),
    legalNotice: answered.legalNotice,
    warnings: answered.warnings,
    testimonies,
    photos: photos.map(photo => photo.name),
    videos: videos.map(video => video.code),
    selections: shownSelections.map(selection => selection.code),
    question: input.question,
    ...(conversation && {
      ...(conversation.code && { article: conversation.code }),
      previousAnswers: input.conversation ?? [],
    }),
    reader: reader.id,
    signedIn: reader.signedIn,
    retrievalPosition: eventPosition,
    model: input.lighterModel === true ? settings.chatFallbackModel : settings.chatModel,
    promptVersion: conversation ? CONVERSATION_PROMPT_VERSION : CHAT_PROMPT_VERSION,
    compliance: answered.compliance,
    expireAt: addDays(startedAt, settings.questionRetentionDays),
  });
  // GAP-01: the gaps of the answer, for the author; the reader never sees them.
  if (answered.gaps.length > 0) {
    await appendEvent({
      type: KNOWLEDGE_GAP_EVENT,
      actor: 'SITE',
      origin: 'CHAT',
      payload: {
        answerId,
        question: input.question,
        gaps: answered.gaps,
        anchors,
        reader: reader.id,
        ...(conversation?.code && { article: conversation.code }),
      },
      expireAt: addDays(startedAt, settings.questionRetentionDays),
    });
  }
  const { compliance: _compliance, kitCodes: _kits, gaps: _gaps, ...shown } = answered;
  return {
    ...shown,
    warnings,
    products,
    // CONT-05: under a sheet, whose title is searched with the question, only the gaps tell that the answer is missing.
    isUnanswered: retrieval.relevance.level === 'none' || answered.gaps.length > 0,
    // CONV-03: the reader answers in their own words: no follow-up question under a message of a conversation.
    followUps: conversation ? [] : shown.followUps,
    answerId,
    photos: photos.map(photo => toPhotoItem(photo)),
    videos,
    selections: shownSelections,
  };
}

/**
 * CONV-02: the context of a message of a conversation: the article (its text and its opener) when the conversation is
 * under an article, the turns before, and the kits and products that they already put forward (CONV-05). The
 * conversation of « Créer mon aménagement » has no article (CONV-07, DEC-235). A turn that the reader can no
 * longer read (another reader, expired) is left out; null when the question is no message of a conversation.
 */
async function readConversation(
  input: AskQuestionInput,
  reader: string,
): Promise<
  | (ConversationContext & {
      code: string | null;
      entities: string[];
      shown: string[];
      decisions: string[];
    })
  | null
> {
  if (!input.conversation) return null;
  // DOC-14: the page of the conversation is an article, or a document of the base documentaire.
  const article = input.articleCode ? await readContextPage(input.articleCode) : null;
  if (!article && input.articleCode) {
    throw new ProblemError(ERROR_CODES.ARTICLE_NOT_FOUND, { code: input.articleCode });
  }
  const stored = await readAnswers(input.conversation);
  const turns = input.conversation
    .map(id => stored.find(answer => answer.id === id))
    .filter((answer): answer is StoredAnswer => answer !== undefined && answer.reader === reader);
  return {
    code: article?.code ?? null,
    entities: article?.entities ?? [],
    article: article ? { title: article.title, text: article.text, opener: article.opener } : null,
    // CONV-08: the question that closed a turn is part of what the reader answered.
    turns: turns.map(turn => ({
      question: turn.question,
      answer: turn.nextQuestion ? `${turn.answer}\n\n${turn.nextQuestion}` : turn.answer,
    })),
    // DEC-359: the photos and the videos too, so that a later message never shows them again.
    shown: turns.flatMap(turn => [
      ...turn.products,
      ...turn.selections,
      ...turn.photos,
      ...(turn.videos ?? []),
    ]),
    decisions: [...new Set(turns.flatMap(turn => turn.decisions ?? []))],
  };
}

/**
 * CONV-02: the retrieval of a message reads the message first, then the title of the article: the new need of the
 * reader leads, the title keeps the topic of a short message (« deux personnes »). The earlier messages stay out of
 * it, so that they don't drown the new need (measured on 2026-11-21: with them, « je manque de longueur » found no
 * seat bridge); the model reads them in the conversation.
 */
function conversationQuery(conversation: ConversationContext, question: string): string {
  return conversation.article ? `${question} : ${conversation.article.title}` : question;
}

/** CHAT-11: a question asked under an article is read with its title. */
async function questionInContext(input: AskQuestionInput): Promise<string> {
  if (input.articleCode) {
    const article = await readContextPage(input.articleCode);
    if (!article)
      throw new ProblemError(ERROR_CODES.ARTICLE_NOT_FOUND, { code: input.articleCode });
    return `À propos de l'article « ${article.title} » : ${input.question}`;
  }
  return input.question;
}

/**
 * The answer of a question, shared by the chat of the site and the tool ask-chat (MCPA-17): the answer written under
 * the compliance rules (CONF-04), then checked without any model (CONF-09, CONF-11, DEC-288). An answer that holds
 * personal data is refused with one error that tells nothing, and traced for the administrator (CONF-08).
 */
export async function composeAnswer(
  question: string,
  retrieval: Retrieval,
  origin: ChatOrigin,
  now: Date,
  { showrooms, selections }: AnswerLists,
  conversation: (ConversationContext & { shown: string[] }) | null = null,
  // CHAT-08, DEC-259: the question asked again after a refusal for the quota of CHAT_MODEL uses the lighter model.
  isLighter = false,
  // TRANS-07, DEC-299: the language of the page, in which the answer is written.
  language: Language = 'fr',
  // READ-07: the reader of a refused answer, so that the deletion of their account finds it.
  reader: string | null = null,
): Promise<
  | (Answered & { compliance: ComplianceCheck; kitCodes: string[]; gaps: string[] })
  | { refused: ProblemError }
> {
  // The products and the rules are read together: the reader waits for the answer (DEC-254).
  const [candidates, stored] = await Promise.all([
    readProductCandidates(retrieval.knowledge, showrooms),
    readComplianceRules(),
  ]);
  // CONV-05: a product already put forward in the conversation is never put forward again.
  const products = conversation
    ? candidates.filter(item => !conversation.shown.includes(item.code))
    : candidates;
  const rules = stored?.rules ?? [];
  const inPlay = await withArticles(rulesInPlay(rules, retrieval.knowledge, question));
  const generationStart = Date.now();
  const written = await answerFromKnowledge(
    question,
    retrieval,
    products,
    complianceSection(rules, inPlay),
    selections,
    conversation,
    isLighter,
    language,
  );
  if ('refused' in written) return written;
  // CONV-08: in a conversation, the question that closes the message is checked as the follow-up questions are.
  const draft = {
    answer: written.answer,
    followUps: conversation
      ? [written.nextQuestion].filter(question => question !== '')
      : written.followUps,
    legalNotice: written.legalNotice,
  };
  const checked = checkAnswer(draft, inPlay, [written.title, ...written.replies]);
  // LOGK-03, DEC-254: how long the reader waits for the model, numbers only.
  logger.info('Answer composed', {
    generationMilliseconds: Date.now() - generationStart,
    answerLength: draft.answer.length,
    rulesInPlayCount: inPlay.length,
    isConversation: conversation !== null,
  });
  const rulesFingerprint = stored?.fingerprint ?? null;
  const rulesInPlayCodes = inPlay.map(rule => rule.code);
  if ('refused' in checked) {
    await appendEvent({
      type: COMPLIANCE_REFUSED_EVENT,
      actor: origin === 'SITE' ? 'SITE' : 'ADMINISTRATOR',
      origin: 'CHAT',
      payload: {
        question,
        draft: draft.answer,
        draftFollowUps: draft.followUps,
        rulesInPlay: rulesInPlayCodes,
        cause: checked.refused,
        chatModel: isLighter ? settings.chatFallbackModel : settings.chatModel,
        promptVersion: conversation ? CONVERSATION_PROMPT_VERSION : CHAT_PROMPT_VERSION,
        rulesFingerprint,
        chatOrigin: origin,
        ...(reader && { reader }),
      },
      expireAt: addDays(now, settings.questionRetentionDays),
    });
    // CONF-08, DEC-160: the same error for every cause, so that a refusal tells nothing and can't be probed.
    return { refused: new ProblemError(ERROR_CODES.CONVERSATION_ANSWER_REFUSED) };
  }
  const compliance: ComplianceCheck = { rulesInPlay: rulesInPlayCodes, rulesFingerprint };
  const nextQuestion = conversation ? (checked.followUps[0] ?? '') : '';
  // CONV-10: a card of the text that the answer doesn't put forward leaves it, so that no card shows a product or a kit
  // that wasn't chosen among the candidates.
  const shown = new Set([...written.products.map(item => item.code), ...written.kitCodes]);
  return {
    ...written,
    answer: withSiteLinks(conversation ? withShownCards(checked.answer, shown) : checked.answer),
    followUps: conversation ? [] : checked.followUps,
    nextQuestion,
    replies: nextQuestion ? written.replies : [],
    legalNotice: checked.legalNotice,
    warnings: checked.warnings,
    compliance,
  };
}

const CARD_LINE = /^\s*\[[^\]]+\]\((?:kit|produit):([a-z0-9-]+)\)\s*$/;

/** CONV-10: the text of a message without the cards of the products and kits that it doesn't put forward. */
export function withShownCards(answer: string, shown: Set<string>): string {
  return answer
    .split('\n')
    .filter(line => {
      const code = CARD_LINE.exec(line)?.[1];
      return code === undefined || shown.has(code);
    })
    .join('\n')
    .replaceAll(/\n{3,}/g, '\n\n')
    .trim();
}

type ChatDraft = ReturnType<typeof chatAnswerSchema.parse>;

/** One call of the chat model: its draft, or the refusal of a failing model or of an answer out of its shape. */
async function writeDraft(
  request: Parameters<typeof generateJson>[0],
): Promise<{ data: ChatDraft } | { refused: ProblemError }> {
  const result = await generateJson(request);
  if ('failure' in result) {
    const definition =
      result.failure === 'quota'
        ? ERROR_CODES.CONVERSATION_MODEL_QUOTA_EXCEEDED
        : ERROR_CODES.CONVERSATION_MODEL_UNAVAILABLE;
    return { refused: new ProblemError(definition) };
  }
  const parsed = chatAnswerSchema.safeParse(parseJson(result.text));
  return parsed.success
    ? { data: parsed.data }
    : { refused: new ProblemError(ERROR_CODES.CONVERSATION_MODEL_UNAVAILABLE) };
}

/** CHAT-36 (DEC-267): whether one of the texts of a draft came back with mangled letters. */
function isMangledDraft(draft: ChatDraft): boolean {
  return hasMangledText([
    draft.title,
    draft.answer,
    draft.nextQuestion ?? '',
    ...draft.replies,
    ...draft.followUps,
  ]);
}

async function answerFromKnowledge(
  question: string,
  retrieval: Retrieval,
  products: SelectionProduct[],
  compliance: string,
  selections: SelectionItem[],
  conversation: ConversationContext | null,
  isLighter: boolean,
  language: Language,
): Promise<(Answered & { kitCodes: string[]; gaps: string[] }) | { refused: ProblemError }> {
  // CONV-04: in a conversation, the model chooses the kits by their code; elsewhere it may only name them (CHAT-35).
  const kits = conversation
    ? selections.map(selection => ({ code: selection.code, nom: selection.name }))
    : selections.map(selection => selection.name);
  const request: Parameters<typeof generateJson>[0] = {
    systemInstruction: [
      CHAT_INSTRUCTIONS,
      ...(conversation ? [CONVERSATION_INSTRUCTIONS] : []),
      ...(language === 'fr' ? [] : [languageInstructions(language)]),
    ].join('\n\n'),
    prompt: buildChatPrompt(
      question,
      retrieval.knowledge,
      products,
      compliance,
      kits,
      conversation,
    ),
    responseJsonSchema: CHAT_ANSWER_JSON_SCHEMA,
    // DEC-259: CHAT_MODEL tells its refusal for quota at once, the page then asks again with CHAT_FALLBACK_MODEL.
    model: isLighter ? settings.chatFallbackModel : settings.chatModel,
    retriesOnQuota: isLighter,
    // DEC-379: the reader waits for this call.
    isHedged: true,
  };
  // CHAT-36 (DEC-267): a draft that came back mangled is asked once more, then refused; it is never shown.
  let parsed = await writeDraft(request);
  if ('data' in parsed && isMangledDraft(parsed.data)) {
    logger.warn('The chat model wrote a mangled draft; it is asked once more.', {
      model: request.model,
    });
    parsed = await writeDraft(request);
    if ('data' in parsed && isMangledDraft(parsed.data)) {
      logger.warn('The chat model wrote a mangled draft twice; the answer is refused.', {
        model: request.model,
      });
      return { refused: new ProblemError(ERROR_CODES.CONVERSATION_MODEL_UNAVAILABLE) };
    }
  }
  if ('refused' in parsed) return parsed;
  // CHAT-12: off the topic of the site, the question is refused; it stays counted and journaled, without an answer.
  if (parsed.data.offTopic) return { refused: new ProblemError(ERROR_CODES.QUESTION_OFF_TOPIC) };
  const anchorCodes = new Set(retrieval.anchorScores.map(anchor => anchor.code));
  // CHAT-06: a code that isn't an anchor is dropped.
  const usedCodes = new Set(parsed.data.usedCodes.filter(code => anchorCodes.has(code)));
  const sources = await readArticleItemsOfEntities([...usedCodes]);
  // CHAT-07: the products that the model chose, in its order, among the candidates only.
  const candidates = new Map(products.map(item => [item.code, item]));
  const chosenCodes = [...new Set(parsed.data.productCodes)].filter(code => candidates.has(code));
  // CHAT-07, DEC-146: then the products that the author linked to the anchors, which the model may have left out.
  const linked = linkedProducts(retrieval).filter(
    code => candidates.has(code) && !chosenCodes.includes(code),
  );
  const completion = linked.slice(0, Math.max(0, LINKED_PRODUCTS - chosenCodes.length));
  // CONV-04, DEC-266: in a conversation, the first product that the model chose, and never a product it didn't
  // choose; a kit only when it chose no product: a reader who looks for an object gets that object, never a whole kit.
  const conversationProducts = conversation
    ? chosenCodes
        .map(code => candidates.get(code))
        .filter(item => item !== undefined)
        .slice(0, MAX_CONVERSATION_TILES)
    : [];
  const chosenKits =
    conversation && conversationProducts.length === 0
      ? [...new Set(parsed.data.kitCodes)]
          .filter(code => selections.some(selection => selection.code === code))
          .slice(0, MAX_CONVERSATION_TILES)
      : [];
  // CONV-09, DEC-238: when the model chose no tile, the message ends on the product that the anchors use first (DEC-146);
  // never on a list that it didn't choose (DEC-378).
  const isBare =
    conversation !== null && conversationProducts.length === 0 && chosenKits.length === 0;
  const fallbackProduct = isBare
    ? linkedProducts(retrieval)
        .map(code => candidates.get(code))
        .find(item => item !== undefined)
    : undefined;
  if (fallbackProduct) conversationProducts.push(fallbackProduct);
  const chosen = conversation
    ? conversationProducts
    : [...chosenCodes, ...completion]
        .map(code => candidates.get(code))
        .filter(item => item !== undefined)
        .slice(0, MAX_PRODUCTS);
  return {
    kitCodes: chosenKits,
    title: parsed.data.title,
    answer: parsed.data.answer,
    sources: sources.map(item => toArticleItem(item)),
    externalSources: externalSourcesOf(retrieval, usedCodes),
    products: chosen,
    followUps: parsed.data.followUps,
    nextQuestion: conversation ? parsed.data.nextQuestion : '',
    replies: conversation ? parsed.data.replies : [],
    gaps: parsed.data.gaps,
    legalNotice: parsed.data.legalNotice,
    warnings: [],
  };
}

/**
 * CHAT-29: the quotes (lived experiences of the author and testimonies) of the chapters that the model read, in their
 * order of relevance, without a repeat. They are already checked and published in the articles: the model writes none.
 */
async function readTestimonies(chapters: RerankedChapter[]): Promise<QuoteBlock[]> {
  const chaptersByArticle = await readChaptersOfArticles([
    ...new Set(chapters.map(chapter => chapter.document)),
  ]);
  const quotes = chapters.flatMap(reranked => {
    const stored = chaptersByArticle
      .get(reranked.document)
      ?.find(chapter => chapter.id === reranked.chunk);
    return (stored?.blocks ?? []).filter(
      (block): block is QuoteBlock => block.type === 'experience' || block.type === 'testimony',
    );
  });
  const seen = new Set<string>();
  return quotes
    .filter(quote => {
      const text = quote.type === 'experience' ? quote.text : quote.content;
      if (seen.has(text)) return false;
      seen.add(text);
      return true;
    })
    .slice(0, MAX_TESTIMONIES);
}

/**
 * CHAT-32, DEC-173: the photos that show an anchor, in the order of the anchors, the most recently taken first, two at
 * most, without a repeat; never a photo not to reproduce (TRAV-09). No model chooses them.
 */
async function readAnswerPhotos(
  anchors: string[],
  earlier: string[],
  language: Language,
): Promise<StoredPhoto[]> {
  const found = await readPhotosOfEntities('fr', anchors);
  // DEC-359: never a photo that an earlier message of the conversation showed.
  const shown = found.filter(photo => !photo.caution && !earlier.includes(photo.name));
  const chosen = anchors.flatMap(code =>
    shown
      .filter(photo => photo.entities.includes(code))
      .toSorted((first, second) => second.takenRank - first.takenRank),
  );
  const unique = chosen.filter(
    (photo, index) => chosen.findIndex(other => other.name === photo.name) === index,
  );
  // TRANS-18: chosen among the French photos, then shown with the texts of the language of the page.
  return photosInLanguage(language, unique.slice(0, MAX_PHOTOS));
}

/**
 * VIDEO-05, DEC-359: the video of the author that shows an anchor, in the order of the anchors, one at most, in the
 * language of the page (a video page not yet translated isn't recommended there); never the video of the page of the
 * conversation, nor one that an earlier message showed. A video not to reproduce comes with its caution.
 */
export async function readAnswerVideos(
  language: ContentLanguage,
  anchors: string[],
  conversation: { code: string | null; shown: string[] } | null,
): Promise<AnswerVideo[]> {
  const found = await readVideoPagesShowing(language, anchors);
  const page = conversation?.code ?? null;
  const allowed = found.filter(
    video =>
      // DEC-383: the page of the conversation is known by its French code.
      frenchCodeOf(video) !== page &&
      (page === null || !(video.shownOn ?? []).includes(page)) &&
      !(conversation?.shown ?? []).includes(video.code),
  );
  const chosen = anchors.flatMap(code =>
    allowed.filter(video => (video.shows ?? []).includes(code)),
  );
  const unique = chosen.filter(
    (video, index) => chosen.findIndex(other => other.code === video.code) === index,
  );
  return unique.slice(0, MAX_VIDEOS).map(video => ({
    code: video.code,
    title: video.title,
    video: video.video,
    caution: video.caution ?? null,
  }));
}

/** The lists of an answer, and the published showrooms they come from, read once a question. */
type AnswerLists = {
  showrooms: Awaited<ReturnType<typeof readShowrooms>>;
  selections: SelectionItem[];
};

/** CHAT-34, CHAT-35: the lists of an answer, read before its generation, so that its text may name them. */
export async function readAnswerLists(anchors: string[]): Promise<AnswerLists> {
  const showrooms = await readShowrooms('fr');
  const { selections } = showrooms;
  return {
    showrooms,
    selections: selectionItemsOf(answerSelections(anchors, selections), selections),
  };
}

/**
 * CHAT-34, DEC-206: the codes of the lists of products of an answer, chosen without a model: the lists that serve an
 * anchor (`about`), in the order of the anchors, then the lists that hold an anchor product (or a product that an
 * anchor uses, DEC-254); four at most, without a repeat. DEC-211: only the lists kept at a shop (`url`): a list that
 * lives on the site only (Decathlon) stays in its showroom for now, its page having no photo yet. DEC-378: no list
 * when none serves the answer.
 */
export function answerSelections(anchors: string[], everyList: PublishedSelection[]): string[] {
  const published = everyList.filter(selection => selection.url !== null);
  const serving = anchors.flatMap(code =>
    published.filter(selection => selection.about.includes(code)),
  );
  const holding = anchors.flatMap(code =>
    published.filter(selection => selection.products.some(product => product.code === code)),
  );
  const codes = [...serving, ...holding].map(selection => selection.code);
  return [...new Set(codes)].slice(0, MAX_PAGE_SELECTIONS);
}

/**
 * CHAT-07, DEC-146: the codes of the anchors that are products, and of the products that an anchor uses (UTILISE), in
 * the order of the anchors, without a repeat.
 */
function linkedProducts(retrieval: Pick<Retrieval, 'knowledge'>): string[] {
  const { anchorNodes, traversedEdges } = retrieval.knowledge;
  const codes = anchorNodes.flatMap(node => [
    ...(node.type === 'product' ? [node.code] : []),
    ...traversedEdges
      .filter(edge => edge.sourceCode === node.code && edge.relation === 'UTILISE')
      .map(edge => edge.targetCode),
  ]);
  return [...new Set(codes)];
}

/**
 * CHAT-07, DEC-254: the published products (of the lists and of the showrooms, never an article: the site has none
 * for a product since DEC-242) among the anchors and the ends of their edges, the products that an anchor uses first
 * (DEC-146); then the products linked in the text of the articles whose chapters the model reads (the gear of the
 * author, DEC-145), without a repeat. A product that the site doesn't publish has no purchase link, so it is never a
 * candidate (DEC-193).
 */
async function readProductCandidates(
  knowledge: RetrievedKnowledge,
  showrooms: AnswerLists['showrooms'],
): Promise<SelectionProduct[]> {
  const documents = [...new Set(knowledge.rerankedChapters.map(chapter => chapter.document))];
  const ofArticles = await readProductLinkCodesOfArticles(documents);
  const published = publishedProducts(showrooms);
  const codes = new Set([
    ...linkedProducts({ knowledge }),
    ...knowledge.anchorNodes.map(node => node.code),
    ...knowledge.traversedEdges.flatMap(edge => [edge.sourceCode, edge.targetCode]),
    ...ofArticles,
  ]);
  const { shops } = showrooms;
  // DEC-228: the chat puts forward the products of an affiliate shop only (Amazon), never a plain link (Decathlon).
  return [...codes]
    .map(code => published.get(code))
    .filter(product => product !== undefined)
    .filter(product => shops.length === 0 || (shopOf(product.url, shops)?.affiliate ?? false));
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * TRANS-07, DEC-299: the warnings, products and kits of an answer in the language of its page; unchanged in French. The
 * glossary of the language names them, and a warning links to the translated sheet of its risk.
 */
async function inLanguage(
  answered: Pick<Answered, 'warnings' | 'products'>,
  selections: SelectionItem[],
  language: Language,
): Promise<Pick<Answered, 'warnings' | 'products'> & { selections: SelectionItem[] }> {
  if (language === 'fr') return { ...answered, selections };
  const { items, glossary } = await readTranslationPublication(language);
  if (!glossary) return { ...answered, selections };
  const slugs = translatedSlugs(items);
  return {
    warnings: answered.warnings.map(warning => warningInLanguage(warning, glossary, slugs)),
    products: answered.products.map(product => productInLanguage(product, glossary)),
    selections: selections.map(selection => selectionInLanguage(selection, glossary)),
  };
}
