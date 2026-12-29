/**
 * The paths of the pages of the site (section 3 of the frontend specification), in one place.
 */
import type { ContentLanguage, DocumentKind, Language } from '@mva/shared';
import { homePathOf } from '@/languages/languages';
import type { SectionKey } from '@/messages/fr';
import { messagesOf } from '@/messages/all';

export const PATHS = {
  /** HOME-01, DEC-436: what the site is and who writes it. */
  home: '/',
  /** LIST-01, DEC-436: the list of the numbered sheets, the home page before. */
  sheets: '/fiches-pratiques',
  /** The start of the address of a guide; the former list at this address redirects to `sheets`. */
  articles: '/guides-pratiques',
  /** DEC-282: the hub page listing every published vehicle model sheet (`contentType === 'vehicle'`). */
  vehicles: '/vehicules',
  gear: '/tests-materiel',
  roadtrips: '/road-trips',
  about: '/qui-suis-je',
  /** AUTH-01, DEC-380: the other pages of the author. */
  architect: '/architecte-ia',
  services: '/services',
  partners: '/travailler-ensemble',
  contact: '/contact',
  /** DEC-278: the page of a conversation with Léo, without an article. */
  chat: '/creer-mon-amenagement',
  /** GLIST-02, DEC-330: « Ma liste ». */
  gearList: '/ma-liste',
  /** CHECK-01, DEC-418: « Vérifier mon aménagement ». */
  layoutCheck: '/verifier-mon-amenagement',
  /** DEC-269: the base documentaire. */
  documents: '/savoir',
  signIn: '/connexion',
  account: '/compte',
  legal: '/mentions-legales',
  privacy: '/confidentialite',
  photoTerms: '/conditions-photos',
  /** MCPP-09: the terms and the privacy notice of the application in ChatGPT, never indexed. */
  chatGptApplication: '/application-chatgpt',
} as const;

export function articlePath(code: string): string {
  return `${PATHS.articles}/${code}`;
}

const FRENCH_SECTIONS: Record<SectionKey, string> = {
  knowledge: PATHS.documents,
  roadtrips: PATHS.roadtrips,
  photos: '/photos',
  vehicles: PATHS.vehicles,
  gear: PATHS.gear,
};

/**
 * DEC-303: the address of a section of the site in the language of a page: the French paths in French, and
 * `/<language>/<word of the section>` in a language where the whole site is translated (`/en/knowledge`), the word
 * being in the messages of the language.
 */
export function sectionPath(language: ContentLanguage, section: SectionKey): string {
  if (language === 'fr') return FRENCH_SECTIONS[section];
  const word = messagesOf(language).slugs[section];
  if (!word) throw new Error(`The language ${language} has no word for the section ${section}.`);
  return `/${language}/${word}`;
}

/** DOC-11: a document of the base documentaire. */
export function documentPath(code: string, language: ContentLanguage = 'fr'): string {
  return `${sectionPath(language, 'knowledge')}/${code}`;
}

/**
 * DOC-10: a page of the list of the documents; the first is the list itself, without a query (SEO-03). DEC-287: the
 * list of one kind is a path too, `/savoir/type/<kind>`, paginated the same way.
 */
export function documentsPagePath(
  page: number,
  kind?: DocumentKind,
  language: ContentLanguage = 'fr',
): string {
  const root = sectionPath(language, 'knowledge');
  const list = kind ? `${root}/type/${kind}` : root;
  return page <= 1 ? list : `${list}/page/${page}`;
}

/** SHOW-08: a showroom of « Showrooms »; the site has no product sheet any more (DEC-242). */
export function showroomPath(code: string, language: ContentLanguage = 'fr'): string {
  return `${sectionPath(language, 'gear')}/${code}`;
}

export function roadtripPath(code: string, language: ContentLanguage = 'fr'): string {
  return `${sectionPath(language, 'roadtrips')}/${code}`;
}

/** PHOTO-01, DEC-294: the page of a photo of a road trip, `/photos/<name>`; `/photos` itself leads to the road trips. */
export function photoPagePath(name: string, language: ContentLanguage = 'fr'): string {
  return `${sectionPath(language, 'photos')}/${name}`;
}

/** DEC-244, DEC-326: a stage of the path, the sheets filtered on it; it kept its address under the home page (DEC-436). */
export function stagePath(code: string, language: Language = 'fr'): string {
  return `${homePathOf(language)}?etape=${code}`;
}

/**
 * DEC-244: the stage nearest to each former category of the home page (`?categorie=`, `/categories/<code>`), so that
 * the links and the rank of the former URLs are kept.
 */
const STAGE_OF_CATEGORY: Record<string, string> = {
  bivouac: 'partir',
  couchage: 'dormir',
  cuisine: 'manger-et-se-laver',
  energie: 'energie',
  hygiene: 'manger-et-se-laver',
  organisation: 'amenager',
  securite: 'decouvrir',
  sport: 'partir',
  vehicules: 'choisir',
  'vie-nomade': 'vivre-la-route',
};

/** DEC-244: the stage that replaces a former category, or the whole list. */
export function categoryPath(code: string): string {
  const stage = STAGE_OF_CATEGORY[code];
  return stage ? stagePath(stage) : PATHS.sheets;
}

/**
 * IMG-01, IMG-04: an illustration, `/images/<name>.webp`, with the start of its digest: a new image under the same name
 * gets a new address, so that every cache keeps an image for a year.
 */
export function imagePath(image: { name: string; digest: string }): string {
  return `/images/${image.name}.webp?v=${image.digest.slice(0, 12)}`;
}

/** IMG-06: a photo of the author, `photos/<folder>/<name>.webp` in the bucket, served under `/images/`. */
export function photoPath(path: string): string {
  return `/images/${path}`;
}
