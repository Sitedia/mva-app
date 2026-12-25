/**
 * The measure of a page view (ANA-02 to ANA-04): one page view at a time, opened at each page and closed at each
 * change of route. A tick each second adds the active time (the tab visible and a gesture of the reader in the last
 * 30 seconds) to the page and to the section under the reading line, at 40 % of the height of the screen. A snapshot of
 * the whole page view leaves each time the tab is hidden, and when the page is closed.
 */
import { PANELS, type PageType, type PageVisitedPayload, type Panel } from '@mva/shared';
import {
  browserOf,
  campaignCodeOf,
  deviceOf,
  pageTypeOf,
  referrerDomain,
  utmOf,
  viewportStep,
} from './context';
import { watchGear, type GearWatch } from './gear';
import { readVisit, readVisitor, touchVisit } from './identifiers';
import { isPostHogConsented } from '@/analytics/posthog';
import { isMeasured, sendMeasure, storageOf } from './send';

/** The time after the last gesture during which the reader still counts as reading. */
export const ACTIVE_MILLISECONDS = 30_000;
/** The reading line, as a share of the height of the screen from its top. */
export const READING_LINE = 0.4;
const TICK_MILLISECONDS = 1000;
const MAX_SECTIONS = 60;
// Few enough that a snapshot stays far under the 16 KB of `/mesure`.
const MAX_LINKS = 20;
const MAX_SELECTIONS = 10;
/** The last activity of the visit is written once a minute at most. */
const VISIT_TOUCH_MILLISECONDS = 60_000;

export type OpenPageView = {
  payload: PageVisitedPayload;
  sections: Map<string, { reachedMs: number | null; activeMs: number }>;
  gearWatch: GearWatch | null;
  /** VISIT-07: the panels seen on the page, and those the reader opened. */
  panelsShown: Set<Panel>;
  panelsOpened: Set<Panel>;
  /** VISIT-08: the lists of products of the row of the page. */
  selectionsShown: Set<string>;
  lastGestureAt: number;
  lastCountedGestureAt: number;
  lastTickAt: number;
  lastVisitTouchAt: number;
  timer: ReturnType<typeof setInterval>;
};

let current: OpenPageView | null = null;
let isFirstOfDocument = true;

export function currentPageView(): OpenPageView | null {
  return current;
}

/** The type and the slug that the page declares on `data-mva-page`, else the type read from its path. */
export function pageOf(path: string): { pageType: PageType; slug: string | null } {
  const element = document.querySelector<HTMLElement>('[data-mva-page]');
  const declared = element?.dataset['mvaPage'] as PageType | undefined;
  return {
    pageType: declared ?? pageTypeOf(path),
    slug: element?.dataset['mvaSlug'] || null,
  };
}

function newId(): string {
  return crypto.randomUUID();
}

function payloadOf(previousPath: string | null, now: number): PageVisitedPayload {
  const path = location.pathname;
  const visit = readVisit(storageOf('sessionStorage'), now, newId);
  const referrer = isFirstOfDocument ? referrerDomain(document.referrer, location.hostname) : null;
  return {
    visitor: readVisitor(storageOf('localStorage'), now, newId),
    visit: visit.id,
    pageView: newId(),
    path,
    ...pageOf(path),
    entry: visit.isNew,
    previousPath,
    referrer,
    utm: utmOf(location.search),
    campaignCode: campaignCodeOf(location.search),
    device: deviceOf(navigator.userAgent),
    browser: browserOf(navigator.userAgent),
    viewportWidth: viewportStep(globalThis.innerWidth),
    activeMs: 0,
    maxDepth: 0,
    endOfText: false,
    sections: [],
    gear: null,
    clicks: { continue: [], ask: 0, followUp: 0, internalLinks: [], social: [] },
    interactions: 0,
  };
}

/** Opens the page view of the current page; `previousPath`: the page before it in the visit, or null. */
export function openPageView(previousPath: string | null): void {
  // A page view is also opened for PostHog alone, when the visitor refused the measure of the site (ANA-10).
  if (!isMeasured() && !isPostHogConsented()) return;
  const now = Date.now();
  const payload = payloadOf(previousPath, now);
  isFirstOfDocument = false;
  current = {
    payload,
    sections: new Map(),
    gearWatch: null,
    panelsShown: new Set(),
    panelsOpened: new Set(),
    selectionsShown: new Set(),
    // The arrival on the page counts as a gesture, not as an interaction.
    lastGestureAt: now,
    lastCountedGestureAt: 0,
    lastTickAt: now,
    lastVisitTouchAt: now,
    timer: setInterval(tick, TICK_MILLISECONDS),
  };
}

/**
 * Sends the last snapshot of the page view, and stops it. At a change of route the document already shows the next
 * page, so the snapshot keeps the state of the last tick, without reading the document again.
 */
export function closePageView(): void {
  if (!current) return;
  send(current);
  clearInterval(current.timer);
  current.gearWatch?.stop();
  current = null;
}

/** Sends the snapshot of the page view so far; the last one of a page view replaces the earlier ones. */
export function sendSnapshot(): void {
  if (!current) return;
  tick();
  send(current);
}

function send({
  payload,
  sections,
  gearWatch,
  panelsShown,
  panelsOpened,
  selectionsShown,
}: OpenPageView): void {
  const snapshot: PageVisitedPayload = {
    ...payload,
    sections: [...sections].slice(0, MAX_SECTIONS).map(([id, section]) => ({ id, ...section })),
    gear: gearWatch?.gear ?? null,
    panels: {
      safety: panelState('safety', panelsShown, panelsOpened),
      sources: panelState('sources', panelsShown, panelsOpened),
      testimonies: panelState('testimonies', panelsShown, panelsOpened),
    },
    ...(selectionsShown.size > 0 && { selections: { shown: [...selectionsShown] } }),
  };
  sendMeasure({ kind: 'page', ...snapshot });
}

function panelState(panel: Panel, shown: Set<Panel>, opened: Set<Panel>) {
  if (opened.has(panel)) return 'opened';
  return shown.has(panel) ? 'closed' : 'none';
}

/** VISIT-07: a folded panel (`data-mva-panel`) opened by the reader, once is enough. */
export function recordPanelOpened(name: string): void {
  if (!current || !(PANELS as readonly string[]).includes(name)) return;
  current.panelsShown.add(name as Panel);
  current.panelsOpened.add(name as Panel);
}

/** VISIT-08: the menu of a product of the text (`SEL-06`), opened by the reader. */
export function recordProductMenuOpened(code: string): void {
  if (!current) return;
  const { visitor, visit, pageView, path, pageType, slug } = current.payload;
  sendMeasure({ kind: 'product-menu', visitor, visit, pageView, path, pageType, slug, code });
}

/** A gesture of the reader; the interactions count the seconds with a gesture. */
export function recordGesture(): void {
  if (!current) return;
  const now = Date.now();
  current.lastGestureAt = now;
  if (now - current.lastCountedGestureAt < TICK_MILLISECONDS) return;
  current.lastCountedGestureAt = now;
  current.payload.interactions += 1;
}

/** Keeps a link of the text clicked, by its path (ANA-04). */
export function recordInternalLink(path: string): void {
  const links = current?.payload.clicks.internalLinks;
  if (links && links.length < MAX_LINKS) links.push(path);
}

function tick(): void {
  if (!current) return;
  const now = Date.now();
  // A throttled timer of a hidden tab never adds more than two ticks at once.
  const elapsed = Math.min(now - current.lastTickAt, 2 * TICK_MILLISECONDS);
  current.lastTickAt = now;
  const isVisible = document.visibilityState === 'visible';
  const isActive = isVisible && now - current.lastGestureAt <= ACTIVE_MILLISECONDS;
  if (isActive) current.payload.activeMs += elapsed;
  measureSections(current, isActive ? elapsed : 0);
  measureDepth(current.payload);
  watchGearOnce(current);
  notePanels(current);
  noteSelections(current);
  current.gearWatch?.tick(elapsed, isVisible);
  if (!isActive || now - current.lastVisitTouchAt < VISIT_TOUCH_MILLISECONDS) return;
  current.lastVisitTouchAt = now;
  touchVisit(storageOf('sessionStorage'), current.payload.visit, now);
}

/** The box of each section of the page: several elements of a section make one box (the title and the photo). */
function sectionBoxes(): Map<string, { top: number; bottom: number }> {
  const boxes = new Map<string, { top: number; bottom: number }>();
  for (const element of document.querySelectorAll<HTMLElement>('[data-mva-section]')) {
    const id = element.dataset['mvaSection'] ?? '';
    const rectangle = element.getBoundingClientRect();
    const box = boxes.get(id);
    boxes.set(id, {
      top: Math.min(box?.top ?? Infinity, rectangle.top),
      bottom: Math.max(box?.bottom ?? -Infinity, rectangle.bottom),
    });
  }
  return boxes;
}

function measureSections(page: OpenPageView, activeElapsed: number): void {
  const line = globalThis.innerHeight * READING_LINE;
  let lastChapterBottom: number | null = null;
  for (const [id, box] of sectionBoxes()) {
    const section = page.sections.get(id) ?? { reachedMs: null, activeMs: 0 };
    if (section.reachedMs === null && box.top <= line) section.reachedMs = page.payload.activeMs;
    if (box.top <= line && box.bottom > line) section.activeMs += activeElapsed;
    page.sections.set(id, section);
    if (id.startsWith('chapitre-')) lastChapterBottom = box.bottom;
  }
  if (lastChapterBottom !== null && lastChapterBottom <= line) page.payload.endOfText = true;
}

function measureDepth(payload: PageVisitedPayload): void {
  const height = document.documentElement.scrollHeight;
  if (height <= 0) return;
  const depth = Math.round(((globalThis.scrollY + globalThis.innerHeight) / height) * 100);
  payload.maxDepth = Math.max(payload.maxDepth, Math.min(100, depth));
}

// The panels are read at each tick: at a change of route, the document already shows the next page.
function notePanels(page: OpenPageView): void {
  for (const element of document.querySelectorAll<HTMLElement>('[data-mva-panel]')) {
    const name = element.dataset['mvaPanel'] ?? '';
    if ((PANELS as readonly string[]).includes(name)) page.panelsShown.add(name as Panel);
  }
}

// VISIT-08: the lists of the row, read at each tick like the panels; a product of the wall of an article isn't one.
function noteSelections(page: OpenPageView): void {
  const cards = document.querySelectorAll<HTMLElement>(
    '[data-mva-section="materiel"] li[data-code]:not([data-kind="product"])',
  );
  for (const card of cards) {
    if (page.selectionsShown.size >= MAX_SELECTIONS) return;
    page.selectionsShown.add(card.dataset['code'] ?? '');
  }
}

// The panel of the gear may come after the first render of the page: it is watched as soon as it is there.
function watchGearOnce(page: OpenPageView): void {
  if (page.gearWatch) return;
  const panel = document.querySelector('[data-mva-section="materiel"]');
  if (panel) page.gearWatch = watchGear(panel);
}
