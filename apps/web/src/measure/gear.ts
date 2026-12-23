/**
 * The measure of « Kits pour s'équiper », the row of the lists of products, during a page view (ANA-03, SEL-04): the
 * panel is seen once it stays 50 % visible for one second, a card once it stays 60 % visible for one second; and how
 * the row is scrolled sideways. The observers only set flags; the tick of the page view adds the time.
 */
import type { PageVisitedPayload } from '@mva/shared';

export const GEAR_VISIBLE_RATIO = 0.5;
export const CARD_VISIBLE_RATIO = 0.6;
export const SEEN_MILLISECONDS = 1000;
/** Two scrolls of the row more than this apart are two gestures. */
const SWIPE_GAP_MILLISECONDS = 400;
const MAX_SHOWN = 50;

type Gear = NonNullable<PageVisitedPayload['gear']>;

export type GearWatch = {
  gear: Gear;
  /** Adds the time of a tick to the panel and to the cards in view; `isCounted`: the tab is visible. */
  tick(elapsed: number, isCounted: boolean): void;
  stop(): void;
};

export function emptyGear(length: number): Gear {
  return {
    seen: false,
    seenMs: 0,
    shown: [],
    row: { length, initial: 0, furthest: 0, scrolled: false, swipes: 0 },
  };
}

/** Watches the panel `materiel` of the page and its cards `li[data-code]`. */
export function watchGear(panel: Element): GearWatch {
  const cards = [...panel.querySelectorAll<HTMLElement>('li[data-code]')];
  const gear = emptyGear(cards.length);
  let isPanelVisible = false;
  const visibleCards = new Set<HTMLElement>();
  const cardMilliseconds = new Map<HTMLElement, number>();

  const panelObserver = new IntersectionObserver(
    entries => {
      isPanelVisible = entries.some(entry => entry.intersectionRatio >= GEAR_VISIBLE_RATIO);
    },
    { threshold: GEAR_VISIBLE_RATIO },
  );
  panelObserver.observe(panel);
  const cardObserver = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        const card = entry.target as HTMLElement;
        if (entry.intersectionRatio >= CARD_VISIBLE_RATIO) visibleCards.add(card);
        else visibleCards.delete(card);
      }
    },
    { threshold: CARD_VISIBLE_RATIO },
  );
  for (const card of cards) cardObserver.observe(card);

  const list = panel.querySelector('ul');
  let lastScrollAt = 0;
  function onScroll(): void {
    const now = Date.now();
    if (now - lastScrollAt > SWIPE_GAP_MILLISECONDS) gear.row.swipes += 1;
    lastScrollAt = now;
    gear.row.scrolled = true;
  }
  list?.addEventListener('scroll', onScroll, { passive: true });

  function countCard(card: HTMLElement, elapsed: number): void {
    const total = (cardMilliseconds.get(card) ?? 0) + elapsed;
    cardMilliseconds.set(card, total);
    const code = card.dataset['code'] ?? '';
    if (total < SEEN_MILLISECONDS || gear.shown.some(item => item.code === code)) return;
    const position = [...(card.parentElement?.children ?? [])].indexOf(card) + 1;
    if (gear.shown.length < MAX_SHOWN) {
      gear.shown.push({
        code,
        circle: card.dataset['circle'] === 'far' ? 'far' : 'near',
        position,
      });
    }
    gear.row.furthest = Math.max(gear.row.furthest, position);
  }

  return {
    gear,
    tick(elapsed, isCounted) {
      if (!isCounted) return;
      if (isPanelVisible) gear.seenMs += elapsed;
      if (!gear.seen && gear.seenMs >= SEEN_MILLISECONDS) {
        gear.seen = true;
        // The cards in view when the panel is first seen, before any scroll of the row.
        if (!gear.row.scrolled) gear.row.initial = visibleCards.size;
      }
      for (const card of visibleCards) countCard(card, elapsed);
    },
    stop() {
      panelObserver.disconnect();
      cardObserver.disconnect();
      list?.removeEventListener('scroll', onScroll);
    },
  };
}
