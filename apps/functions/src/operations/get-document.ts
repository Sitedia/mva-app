/**
 * The query get-document: one document of the « Base documentaire » whole, with the warnings of its safety rules in
 * play, computed at reading, its products and the list of a page without product tile read again (DOC-07, DOC-17), and
 * the photo of its header (DOC-16). The code of an entity that a document
 * consolidates answers that document (DEC-277): the former documents, one per entity, had the code of their entity.
 * Before it, a former code of a lesson answers the document that took it over (DEC-287).
 */
import {
  getDocumentInput,
  type AnswerWarning,
  type ContentLanguage,
  ERROR_CODES,
  ProblemError,
  type GetDocumentAnswer,
  type GetDocumentInput,
  type PhotoItem,
} from '@mva/shared';
import { translatedSlugs, warningInLanguage } from '../articles/in-language.js';
import { productLinksOf } from '../articles/selection-items.js';
import { readComplianceRules } from '../firestore/compliance-rules.js';
import {
  entitiesOf,
  readDocument,
  readDocumentByFormerCode,
  readDocumentItemsHolding,
} from '../firestore/documents.js';
import { readPhotos } from '../firestore/photos.js';
import { readTranslationPublication } from '../firestore/translations.js';
import { readShowrooms } from '../firestore/publications.js';
import { articleWarnings } from '../knowledge/compliance.js';
import { toPhotoItem } from './list-roadtrips.js';

export const inputSchema = getDocumentInput;

export async function execute(input: GetDocumentInput): Promise<GetDocumentAnswer> {
  // DEC-287: the exact code, then a former code of a lesson, then the code of an entity (DEC-277).
  const document =
    (await readDocument(input.language, input.code)) ??
    (await readDocumentByFormerCode(input.language, input.code)) ??
    (await readDocumentHolding(input.language, input.code));
  if (!document) throw new ProblemError(ERROR_CODES.DOCUMENT_NOT_FOUND, { code: input.code });
  const [rules, { selections }, photo] = await Promise.all([
    readComplianceRules(),
    readShowrooms(input.language),
    readHeaderPhoto(input.language, document.photo ?? null),
  ]);
  const {
    contentDigest: _digest,
    editorialDigest: _editorialDigest,
    editedOn,
    line: _line,
    rank: _rank,
    shows: _shows,
    shownOn: _shownOn,
    products,
    ...shown
  } = document;
  return {
    ...shown,
    // DEC-311: the page shows the date of its text, the one of the sitemap.
    updatedOn: editedOn ?? document.updatedOn,
    // DEC-287: a document stored before the kinds is a lesson, without a sheet nor theme links.
    kind: document.kind ?? 'lecon',
    fiche: document.fiche ?? null,
    themeLinks: document.themeLinks ?? [],
    // DEC-325: a document stored before its languages has none.
    languages: document.languages ?? [],
    // DEC-383: none in a document published before its slugs.
    slugs: document.slugs ?? {},
    untranslatedLinks: document.untranslatedLinks ?? [],
    products: productLinksOf(products, selections),
    // DOC-16, DOC-17: none from an older corpus.
    photo,
    image: document.image ?? null,
    // VIDEO-04, VIDEO-06, DEC-359: the transcript and the caution of the page of a video; none elsewhere.
    transcript: document.transcript ?? [],
    caution: document.caution ?? null,
    // PUB-28: none in a document published before the methods.
    method: document.method ?? null,
    reviewedOn: document.reviewedOn ?? null,
    // PUB-29: only for the Markdown version of the page.
    context: input.requiresContext ? (document.context ?? null) : null,
    // DOC-20: none in a document published before the lessons that open on the author.
    fallbackKit: selections.find(selection => selection.code === document.fallbackKit) ?? null,
    // DEC-197: the warnings computed at reading, so that a new safety rule needs no new publication.
    safety: await warningsInLanguage(
      input.language,
      rules ? await articleWarnings(rules.rules, entitiesOf(document), document.code) : [],
    ),
  };
}

/** TRANS-18, DEC-380: the warnings in the language of the page, each with its link to a translated sheet. */
async function warningsInLanguage(
  language: ContentLanguage,
  warnings: AnswerWarning[],
): Promise<AnswerWarning[]> {
  if (language === 'fr' || warnings.length === 0) return warnings;
  const { items, glossaries } = await readTranslationPublication();
  const glossary = glossaries.find(item => item.language === language);
  if (!glossary) return warnings;
  const slugs = translatedSlugs(items, language);
  return warnings.map(warning => warningInLanguage(warning, glossary, slugs));
}

/** DEC-277: the document that consolidates this entity, if any. */
async function readDocumentHolding(language: ContentLanguage, entity: string) {
  const [holder] = await readDocumentItemsHolding(language, [entity]);
  return holder ? readDocument(language, holder.code) : undefined;
}

/**
 * DOC-16: the published photo of the header, in the language of the page, else the French one; never a photo not to
 * reproduce, shown in the article of its risk only (TRAV-09).
 */
async function readHeaderPhoto(
  language: ContentLanguage,
  name: string | null,
): Promise<PhotoItem | null> {
  if (!name) return null;
  const [found] = await readPhotos(language, [name]);
  const [french] = found || language === 'fr' ? [] : await readPhotos('fr', [name]);
  const photo = found ?? french;
  return photo && !photo.caution ? toPhotoItem(photo) : null;
}
