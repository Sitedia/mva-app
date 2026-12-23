import { describe, expect, it } from 'vitest';
import { postHogEventOf, withMeasuredAddress } from './mirror';

describe('the copy of a measure for PostHog (ANA-10)', () => {
  it('names the event and drops the identifiers of the measure of the site', () => {
    const measure = {
      kind: 'product-click',
      visitor: 'v-1',
      visit: 'w-1',
      pageView: 'p-1',
      path: '/guides-pratiques/eau',
      code: 'gourde-inox',
      affiliate: true,
    };
    expect(postHogEventOf(measure, 'ph-1')).toEqual({
      event: 'product_link_clicked',
      properties: {
        path: '/guides-pratiques/eau',
        code: 'gourde-inox',
        affiliate: true,
        page_view: 'ph-1',
      },
    });
  });

  it('copies a page view and the opening of the menu of a product', () => {
    expect(postHogEventOf({ kind: 'page', activeMs: 12 }, 'ph-2')?.event).toBe('page_visited');
    expect(postHogEventOf({ kind: 'product-menu', code: 'x' }, 'ph-2')?.event).toBe(
      'product_menu_opened',
    );
  });

  it('copies nothing of an unknown kind', () => {
    expect(postHogEventOf({ kind: 'other' }, 'ph-3')).toBeNull();
    expect(postHogEventOf({}, 'ph-3')).toBeNull();
  });
});

describe('the address of a measure in PostHog (ANA-10)', () => {
  const origin = 'https://ma-voiture-amenagee.fr';

  it('takes the address of the measured page, not the one of the next page', () => {
    const properties = {
      path: '/guides-pratiques/eau',
      $pathname: '/',
      $current_url: `${origin}/`,
    };
    expect(withMeasuredAddress('page_visited', properties, origin)).toEqual({
      path: '/guides-pratiques/eau',
      $pathname: '/guides-pratiques/eau',
      $current_url: `${origin}/guides-pratiques/eau`,
    });
  });

  it('keeps the parameters of the address when the page is the same', () => {
    const properties = { path: '/', $pathname: '/', $current_url: `${origin}/?utm_source=x` };
    expect(withMeasuredAddress('page_visited', properties, origin)).toBe(properties);
  });

  it('never changes another event', () => {
    const properties = { path: '/a', $pathname: '/b' };
    expect(withMeasuredAddress('page_shared', properties, origin)).toBe(properties);
    expect(withMeasuredAddress('$pageview', properties, origin)).toBe(properties);
  });
});
