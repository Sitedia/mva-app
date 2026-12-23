/**
 * AFF-01, AFF-02 (SHOW-03, DEC-169): only a link to an affiliate shop is a partner link.
 */
import { describe, expect, it } from 'vitest';
import type { Shop } from '@mva/shared';
import { FALLBACK_SHOPS, relationOf, shopOf } from './shops';

describe('shopOf (AFF-01)', () => {
  it('finds the shop of a link by its domain or a subdomain of it', () => {
    expect(shopOf('https://link.amazon/B09PHDFSH', FALLBACK_SHOPS)?.name).toBe('Amazon');
    expect(shopOf('https://www.decathlon.fr/p/mug', FALLBACK_SHOPS)?.name).toBe('Decathlon');
    expect(shopOf('https://www.darty.com/nav/x', FALLBACK_SHOPS)).toBeNull();
    expect(shopOf('https://www.dacia.fr/', FALLBACK_SHOPS)).toBeNull();
    expect(shopOf('/guides-pratiques/x', FALLBACK_SHOPS)).toBeNull();
  });

  it('AFF-02: makes Amazon the only affiliate of the fallback table, and recommends Amazon and Decathlon', () => {
    expect(FALLBACK_SHOPS.filter(shop => shop.affiliate).map(shop => shop.name)).toEqual([
      'Amazon',
    ]);
    expect(FALLBACK_SHOPS.filter(shop => shop.recommended).map(shop => shop.name)).toEqual([
      'Amazon',
      'Decathlon',
    ]);
  });
});

describe('relationOf (AFF-01)', () => {
  it('marks a link of an affiliate shop as sponsored, and any other link as a plain one', () => {
    expect(relationOf('https://link.amazon/B09PHDFSH', FALLBACK_SHOPS)).toBe(
      'sponsored nofollow noopener noreferrer',
    );
    expect(relationOf('https://www.decathlon.fr/p/mug', FALLBACK_SHOPS)).toBe(
      'noopener noreferrer',
    );
    expect(relationOf('https://www.service-public.fr/', FALLBACK_SHOPS)).toBe(
      'noopener noreferrer',
    );
    expect(relationOf('/guides-pratiques/x', FALLBACK_SHOPS)).toBeNull();
  });

  it('follows the published table of the shops', () => {
    const shops: Shop[] = [
      { name: 'Decathlon', domains: ['decathlon.fr'], affiliate: true, recommended: true },
    ];
    expect(relationOf('https://www.decathlon.fr/p/mug', shops)).toBe(
      'sponsored nofollow noopener noreferrer',
    );
    expect(relationOf('https://link.amazon/B09PHDFSH', shops)).toBe('noopener noreferrer');
  });
});
