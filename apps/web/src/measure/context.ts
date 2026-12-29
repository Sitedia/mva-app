/**
 * What the measure of the audience says of a page and of its visitor, reduced so that it identifies nobody (ANA-03):
 * the UTM parameters and the short code of a campaign `cf` only (`gclid`, `fbclid`, and the others are dropped), the domain of the page of origin, the
 * family of the device and of the browser, and a step of the width of the screen. Plain functions, without the DOM.
 */
import { CAMPAIGN_CODE, LANGUAGES, type PageType, type ProductPlace } from '@mva/shared';
import { homePathOf } from '@/languages/languages';

export type Utm = {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
  term: string | null;
};

const UTM_MAX_LENGTH = 100;

function utmValue(parameters: URLSearchParams, name: string): string | null {
  const value = parameters.get(`utm_${name}`)?.trim() ?? '';
  return value ? value.slice(0, UTM_MAX_LENGTH) : null;
}

/** The UTM parameters of the address of the page, each or null. */
export function utmOf(search: string): Utm {
  const parameters = new URLSearchParams(search);
  return {
    source: utmValue(parameters, 'source'),
    medium: utmValue(parameters, 'medium'),
    campaign: utmValue(parameters, 'campaign'),
    content: utmValue(parameters, 'content'),
    term: utmValue(parameters, 'term'),
  };
}

/**
 * ANA-07: the short code of a campaign (`?cf=c1`: a business card, an application), in lower case, or null when the
 * address has none or a code of another shape.
 */
export function campaignCodeOf(search: string): string | null {
  const code = new URLSearchParams(search).get('cf')?.trim().toLowerCase() ?? '';
  return CAMPAIGN_CODE.test(code) ? code : null;
}

/**
 * ANA-07: the query of the address without `cf`, so that a link shared from a business card doesn't count its readers
 * as readers of the card; the other parameters stay as they are.
 */
export function withoutCampaignCode(search: string): string {
  const parameters = new URLSearchParams(search);
  if (!parameters.has('cf')) return search;
  parameters.delete('cf');
  const query = parameters.toString();
  return query ? `?${query}` : '';
}

/** The domain of the page of origin, or null for a direct visit or a page of the site itself. */
export function referrerDomain(referrer: string, ownHost: string): string | null {
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (!host || host === ownHost) return null;
    return /^[a-z0-9.-]{1,253}$/.test(host) ? host : null;
  } catch {
    return null;
  }
}

export function deviceOf(userAgent: string): 'mobile' | 'tablet' | 'desktop' {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(userAgent)) return 'tablet';
  if (/Mobi|iPhone|Android/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

// The order matters: Edge, Opera, and Samsung Internet name Chrome too, and Chrome names Safari.
const BROWSER_PATTERNS = [
  ['edge', /Edg\//],
  ['opera', /OPR\//],
  ['samsung', /SamsungBrowser/],
  ['firefox', /Firefox|FxiOS/],
  ['chrome', /Chrome|CriOS/],
  ['safari', /Safari/],
] as const;

export function browserOf(
  userAgent: string,
): 'chrome' | 'safari' | 'firefox' | 'edge' | 'samsung' | 'opera' | 'other' {
  return BROWSER_PATTERNS.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? 'other';
}

export function viewportStep(width: number): '<480' | '<768' | '<1280' | '>=1280' {
  if (width < 480) return '<480';
  if (width < 768) return '<768';
  if (width < 1280) return '<1280';
  return '>=1280';
}

/**
 * The type of a page that declares none (`data-mva-page`), read from its path: the home page, a list, an answer, or
 * another page.
 */
export function pageTypeOf(path: string): PageType {
  if (LANGUAGES.some(language => homePathOf(language) === path)) return 'home';
  const lists = ['/tests-materiel', '/road-trips', '/savoir'];
  return lists.includes(path) ? 'list' : 'other';
}

const PLACES: Record<string, ProductPlace> = {
  // DEC-248: a product card of a showroom.
  showroom: 'showroom',
  // SHOW-12, DEC-339: the tile at the head of the page of a product.
  'product-sheet': 'product-sheet',
  'selection-row': 'selection-row',
  'in-text': 'in-text',
  'in-text-selection': 'in-text-selection',
  wall: 'wall',
  'wall-selection': 'wall-selection',
  // GLIST-07: a product of « Ma liste ».
};

/**
 * Where the link of a product or of a list was clicked (ANA-04, VISIT-08), from the place of the link
 * (`data-mva-place`): a product card of a showroom is `showroom`, a product card of a chapter (MD-12) is in the text like
 * the menu of a product (SEL-06); the page itself says which page holds the row of lists.
 */
export function productPlaceOf(place: string): ProductPlace {
  return PLACES[place] ?? 'in-text';
}
