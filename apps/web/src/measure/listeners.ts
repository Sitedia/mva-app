/**
 * The listeners of the document that feed the measure (ANA-02 to ANA-04): the gestures of the reader, the hiding of the
 * tab (a snapshot), and the clicks. A click on the link of a product or of a list (`a[data-mva-product]`) leaves at
 * once as a `ProductLinkClickedEvent`, middle click and long press included; the link itself is never changed. The
 * other clicks counted are « Pour continuer » (`data-mva-continue`), the button of Léo (`ask`) and the questions of the
 * chapters (`follow-up`, `data-mva-click`, DEC-333), and the links of the text of the chapters, never the actions of
 * the page over its first heading (`data-mva-actions`). The opening of a folded panel (`data-mva-panel`, VISIT-07) is
 * kept in the page view by the panel itself (`Fold`), and the opening of a product menu (VISIT-08) is sent by
 * `ProductPopover`.
 */
import { CONTINUE_REASONS, SOCIAL_NETWORKS, type ProductLinkClickedPayload } from '@mva/shared';
import { productPlaceOf } from './context';
import {
  currentPageView,
  recordGesture,
  recordInternalLink,
  sendSnapshot,
  type OpenPageView,
} from './page-view';
import { sendMeasure } from './send';

const GESTURES = ['scroll', 'touchstart', 'click', 'keydown', 'mousemove'] as const;
// The reasons of the contract, so that a reason added there (DEC-358) is counted here too.
const CONTINUE_REASON_SET = new Set<string>(CONTINUE_REASONS);

/** Installs the listeners once, and answers the function that removes them. */
export function startListening(): () => void {
  const options = { capture: true, passive: true };
  for (const gesture of GESTURES) document.addEventListener(gesture, recordGesture, options);
  document.addEventListener('visibilitychange', onVisibilityChange);
  globalThis.addEventListener('pagehide', sendSnapshot);
  document.addEventListener('click', onClick, options);
  document.addEventListener('auxclick', onAuxiliaryClick, options);
  document.addEventListener('contextmenu', onContextMenu, options);
  return () => {
    for (const gesture of GESTURES) document.removeEventListener(gesture, recordGesture, options);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    globalThis.removeEventListener('pagehide', sendSnapshot);
    document.removeEventListener('click', onClick, options);
    document.removeEventListener('auxclick', onAuxiliaryClick, options);
    document.removeEventListener('contextmenu', onContextMenu, options);
  };
}

function onVisibilityChange(): void {
  if (document.visibilityState === 'hidden') sendSnapshot();
}

function elementOf(event: Event): Element | null {
  return event.target instanceof Element ? event.target : null;
}

function onClick(event: MouseEvent): void {
  const target = elementOf(event);
  const page = currentPageView();
  if (!target || !page) return;
  const product = target.closest<HTMLElement>('a[data-mva-product]');
  if (product) sendProductClick(product, page);
  countClick(target, page);
}

// The middle button opens the link in a new tab.
function onAuxiliaryClick(event: MouseEvent): void {
  const product = elementOf(event)?.closest<HTMLElement>('a[data-mva-product]');
  const page = currentPageView();
  if (product && page && event.button === 1) sendProductClick(product, page);
}

// A long press on a phone, or the right button, opens the menu of the link.
function onContextMenu(event: MouseEvent): void {
  const product = elementOf(event)?.closest<HTMLElement>('a[data-mva-product]');
  const page = currentPageView();
  if (product && page) sendProductClick(product, page);
}

function countClick(target: Element, page: OpenPageView): void {
  const clicks = page.payload.clicks;
  const reason = target.closest<HTMLElement>('[data-mva-continue]')?.dataset['mvaContinue'];
  if (reason && CONTINUE_REASON_SET.has(reason) && clicks.continue.length < 50) {
    clicks.continue.push(reason as (typeof clicks.continue)[number]);
  }
  const kind = target.closest<HTMLElement>('[data-mva-click]')?.dataset['mvaClick'];
  if (kind === 'ask') clicks.ask += 1;
  else if (kind === 'follow-up') clicks.followUp += 1;
  const social = target.closest<HTMLElement>('[data-mva-social]')?.dataset['mvaSocial'];
  const network = SOCIAL_NETWORKS.find(name => name === social);
  if (network && clicks.social.length < 50) clicks.social.push(network);
  // The link of a list of the menu of a product is a click of a list, not a link of the text.
  const link = target.closest<HTMLAnchorElement>(
    // ANN-06, HOME-04: the button of an announcement and the links of the home page are links of the page too.
    '[data-mva-section^="chapitre-"] a[href^="/"]:not([data-mva-product]), [data-mva-section="announcement"] a[href^="/"], [data-mva-section^="accueil-"] a[href^="/"]',
  );
  // DEC-334: the actions of the page stand in its first chapter; they are no links of its text.
  if (link && !link.closest('[data-mva-actions]')) recordInternalLink(new URL(link.href).pathname);
}

/** A card of the row of lists, or a product of the page of a list (SEL-05), whose rank is measured. */
const RANKED_CARD =
  '[data-mva-section="materiel"] li[data-code], [data-mva-section="liste"] li[data-code]';

function sendProductClick(link: HTMLElement, page: OpenPageView): void {
  const { visitor, visit, pageView, path, pageType, slug } = page.payload;
  const card = link.closest<HTMLElement>(RANKED_CARD);
  const isRow = card?.closest('[data-mva-section="materiel"]') !== null;
  const position = card ? [...(card.parentElement?.children ?? [])].indexOf(card) + 1 : null;
  const payload: ProductLinkClickedPayload = {
    visitor,
    visit,
    pageView,
    path,
    pageType,
    slug,
    code: link.dataset['mvaProduct'] || null,
    shop: link.dataset['mvaShop'] || null,
    affiliate: link.dataset['mvaAffiliate'] === 'true',
    place: productPlaceOf(link.dataset['mvaPlace'] ?? ''),
    position,
    circle: card && isRow ? 'near' : null,
    target: link.dataset['mvaTarget'] === 'selection' ? 'selection' : 'product',
    selection: link.dataset['mvaSelection'] || null,
  };
  sendMeasure({ kind: 'product-click', ...payload });
}
