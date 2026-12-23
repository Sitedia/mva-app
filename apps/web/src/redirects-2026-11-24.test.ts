/**
 * LIST-06, DEC-242, DEC-282: former /articles/ and /retours-experience/ URLs of withdrawn guides and product sheets
 * redirect directly to their final destination in a single 301 hop before the generic :code rules.
 */
import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';
import { FORMER_GUIDES } from './redirects-2026-12-14';

describe('redirects (LIST-06, DEC-282)', () => {
  it('redirects former product and guide URLs directly in 301 before generic :code rules', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    const genericArticlesIndex = redirects.findIndex(rule => rule.source === '/articles/:code');
    expect(genericArticlesIndex).toBeGreaterThan(0);

    const productFromArticles = redirects.findIndex(
      rule => rule.source === '/articles/booster-batterie-compresseur',
    );
    expect(productFromArticles).toBeGreaterThanOrEqual(0);
    expect(productFromArticles).toBeLessThan(genericArticlesIndex);
    expect(redirects[productFromArticles]).toMatchObject({
      destination: '/tests-materiel/amazon',
      statusCode: 301,
    });

    const productFromGuides = redirects.find(
      rule => rule.source === '/guides-pratiques/booster-batterie-compresseur',
    );
    expect(productFromGuides).toMatchObject({
      destination: '/tests-materiel/amazon',
      statusCode: 301,
    });

    const guideFromArticles = redirects.findIndex(
      rule => rule.source === '/articles/camping-sauvage',
    );
    expect(guideFromArticles).toBeGreaterThanOrEqual(0);
    expect(guideFromArticles).toBeLessThan(genericArticlesIndex);
    expect(redirects[guideFromArticles]).toMatchObject({
      destination: '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture',
      statusCode: 301,
    });
  });

  it('redirects a renamed guide, its former prefixes, and the guides it took over, in one 301 hop (DEC-291)', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    for (const source of [
      '/guides-pratiques/comment-bien-dormir-dans-sa-voiture',
      '/articles/comment-bien-dormir-dans-sa-voiture',
      '/retours-experience/comment-bien-dormir-dans-sa-voiture',
      '/guides-pratiques/dormir-malgre-bruit-lumiere',
    ]) {
      expect(redirects.find(rule => rule.source === source)).toMatchObject({
        destination: '/guides-pratiques/dormir-dans-sa-voiture',
        statusCode: 301,
      });
    }
    expect(
      redirects.some(rule => rule.destination.endsWith('/comment-bien-dormir-dans-sa-voiture')),
    ).toBe(false);
  });

  it('sends a withdrawn product sheet to the guide that uses its product, and a news article to the guide of its topic (DEC-309)', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    for (const [source, destination] of [
      ['/tests-materiel/tire-tiques', '/guides-pratiques/equipement-complet-road-trip'],
      ['/articles/tire-tiques', '/guides-pratiques/equipement-complet-road-trip'],
      // DEC-339: a product shown again by a showroom has its page of test, where its former addresses lead.
      ['/articles/matelas-pliable-dreamstar', '/tests-materiel/matelas-pliable-dreamstar'],
      ['/guides-pratiques/matelas-pliable-dreamstar', '/tests-materiel/matelas-pliable-dreamstar'],
      ['/guides-pratiques/booster-batterie-compresseur', '/tests-materiel/amazon'],
      [
        '/actualites/allos-route-du-lac-fermee-le-soir',
        '/guides-pratiques/est-ce-interdit-de-dormir-dans-sa-voiture',
      ],
      ['/blog/anti-buee-ventilation-nuit-voiture', '/guides-pratiques/buee-voiture'],
    ]) {
      expect(redirects.find(rule => rule.source === source)).toMatchObject({
        destination,
        statusCode: 301,
      });
    }
    expect(
      redirects.some(rule => rule.source === '/tests-materiel/matelas-pliable-dreamstar'),
    ).toBe(false);
    const specific = redirects.findIndex(
      rule => rule.source === '/actualites/allos-route-du-lac-fermee-le-soir',
    );
    const generic = redirects.findIndex(rule => rule.source === '/actualites/:code');
    expect(specific).toBeLessThan(generic);
  });

  it('sends a guide of a former version of the site to the guide of its topic, in one hop (DEC-332)', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    for (const { source, destination } of FORMER_GUIDES) {
      const slug = source.slice('/guides-pratiques/'.length);
      for (const prefix of ['/articles/', '/retours-experience/', '/guides-pratiques/']) {
        expect(redirects.find(rule => rule.source === `${prefix}${slug}`)).toMatchObject({
          destination,
          statusCode: 301,
        });
      }
      expect(redirects.some(rule => rule.source === destination)).toBe(false);
    }
    const index = (source: string) => redirects.findIndex(rule => rule.source === source);
    expect(index('/articles/glaciere-12v')).toBeLessThan(index('/articles/:code'));
    expect(index('/retours-experience/amenagement-reversible')).toBeLessThan(
      index('/retours-experience/:code'),
    );
  });
});
