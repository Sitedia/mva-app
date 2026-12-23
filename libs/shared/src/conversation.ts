/**
 * The contract of the conversation: the search, the chat, the quotas, and the sessions of the readers
 * (conversation specification).
 */
import { z } from 'zod';
import { answerId } from './answers';
import { articleItem, pageVideo } from './articles';
import { answerWarnings } from './compliance';
import { kebabCode } from './codes';
import { photoCaution, photoItem } from './photos';
import { selectionItem, selectionProductItem } from './selections';
import { contentLanguage, language } from './languages';

/** CONV-06, DEC-231: the messages of a reader in one conversation under an article, at most. */
export const MAX_CONVERSATION_TURNS = 6;

export const askQuestionInput = z.strictObject({
  question: z.string().trim().min(2).max(2000),
  /** CHAT-11: the article under which the question is asked, for its context. */
  articleCode: kebabCode.optional(),
  /** FUP-03: the question is a follow-up question that the reader clicked, journaled as such. */
  followUp: z.boolean().optional(),
  /**
   * CHAT-08, DEC-259: the question is asked again after a refusal for the quota of the model, with the lighter model
   * `CHAT_FALLBACK_MODEL`.
   */
  lighterModel: z.boolean().optional(),
  /**
   * CONV-01, DEC-231: the question is a message of the conversation under the article `articleCode`; the ids of the
   * answers of its earlier turns, in their order, empty for the first message.
   */
  conversation: z
    .array(answerId)
    .max(MAX_CONVERSATION_TURNS - 1)
    .optional(),
  /** TRANS-07, DEC-299: the language of the page; the answer is written in it. French when absent. */
  language: language.optional(),
});
export type AskQuestionInput = z.infer<typeof askQuestionInput>;

/**
 * VIDEO-05, DEC-359: a video of the author that an answer recommends: the code and the title of its page in the base
 * (`/savoir/<code>`), its YouTube video, and, for a video not to reproduce, the subject and the sheet of its risk.
 */
export const answerVideo = z.object({
  code: z.string(),
  title: z.string(),
  video: pageVideo,
  caution: photoCaution.nullable().default(null),
});
export type AnswerVideo = z.infer<typeof answerVideo>;

export const askQuestionAnswer = z.object({
  /** CHAT-07: the id of the stored answer, the path of its page `/reponse/<id>` (ANS-01). */
  answerId: z.string(),
  /** CHAT-24: the question reworded by the model, plain text, the title of the answer page. */
  title: z.string(),
  answer: z.string(),
  /** The pages of the site that the answer leans on: « Lire aussi » (DEC-388). */
  sources: z.array(articleItem),
  /** CHAT-38, DEC-388: the references outside the site that the entities of the answer hold, eight at most. */
  externalSources: z.array(z.string()).default([]),
  /**
   * CHAT-07, DEC-254: the products put forward, as the lists and the showrooms publish them (the site has no product
   * sheet since DEC-242): each leads to its shop.
   */
  products: z.array(selectionProductItem),
  followUps: z.array(z.string()).default([]),
  /**
   * CONV-08, DEC-237: the question that closes a message of a conversation, and the two or three short
   * replies proposed under it (DEC-333); empty elsewhere.
   */
  nextQuestion: z.string().default(''),
  replies: z.array(z.string()).default([]),
  /** CONT-05, DEC-380: the knowledge lacks what the reader asked: the page proposes to write to the author. */
  isUnanswered: z.boolean().default(false),
  legalNotice: z.boolean().default(false),
  /** CONF-11, DEC-174: the warnings of every rule in play, in the panel « Sécurité ». */
  warnings: answerWarnings,
  /**
   * CHAT-32, DEC-173: the photos of the entities found, two at most; DEC-359: in a conversation too, never one that an
   * earlier message showed.
   */
  photos: z.array(photoItem).default([]),
  /** VIDEO-05, DEC-359: the video of the author that shows an entity found, one at most. */
  videos: z.array(answerVideo).default([]),
  /** CHAT-34, DEC-206: the lists of products under the answer, four at most. */
  selections: z.array(selectionItem).default([]),
});
export type AskQuestionAnswer = z.infer<typeof askQuestionAnswer>;

export const emptyInput = z.strictObject({});

/** DEC-303: the queries of the whole site that take nothing but the language of the page. */
export const languageInput = z.strictObject({ language: contentLanguage });
export type LanguageInput = z.infer<typeof languageInput>;

const quotaUse = z.object({ used: z.number(), limit: z.number(), remaining: z.number() });
export type QuotaUse = z.infer<typeof quotaUse>;

export const readerQuotaAnswer = z.object({
  signedIn: z.boolean(),
  chat: quotaUse,
  search: quotaUse,
  /** The daily quota of the chat with an account, so that a visitor is told what an account gives (CHAT-26). */
  signedInChatLimit: z.number(),
  /** ACC-02, ACC-05: the account of a valid session, verified or not; null for a visitor. */
  account: z.object({ email: z.string(), emailVerified: z.boolean() }).nullable(),
  resetAt: z.string(),
});
export type ReaderQuotaAnswer = z.infer<typeof readerQuotaAnswer>;

export const createSessionInput = z.strictObject({
  idToken: z.string().min(1).max(4096),
});
export type CreateSessionInput = z.infer<typeof createSessionInput>;

export const createSessionAnswer = z.object({
  sessionCookie: z.string(),
  expiresAt: z.string(),
  /** ANA-06: the verified address is one of `ADMINISTRATOR_EMAILS`: the device is kept out of the measure. */
  isAdministrator: z.boolean(),
});
export type CreateSessionAnswer = z.infer<typeof createSessionAnswer>;
