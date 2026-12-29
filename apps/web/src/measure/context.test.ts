import { describe, expect, it } from 'vitest';
import {
  browserOf,
  campaignCodeOf,
  deviceOf,
  pageTypeOf,
  productPlaceOf,
  referrerDomain,
  utmOf,
  viewportStep,
  withoutCampaignCode,
} from './context';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const WINDOWS_EDGE =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0';
const FIREFOX = 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0';
const SITE = 'ma-voiture-amenagee.fr';

describe('utmOf (ANA-03)', () => {
  it('keeps the UTM parameters only, and drops gclid and the others', () => {
    expect(utmOf('?utm_source=google&utm_medium=cpc&utm_campaign=123&gclid=abc&fbclid=x')).toEqual({
      source: 'google',
      medium: 'cpc',
      campaign: '123',
      content: null,
      term: null,
    });
  });

  it('answers null for each absent or blank parameter, and cuts a long one', () => {
    expect(utmOf('')).toEqual({
      source: null,
      medium: null,
      campaign: null,
      content: null,
      term: null,
    });
    expect(utmOf(`?utm_term=${'a'.repeat(150)}`).term).toHaveLength(100);
    expect(utmOf('?utm_content=%20').content).toBeNull();
  });
});

describe('campaignCodeOf (ANA-07)', () => {
  it('reads the short code of a campaign, in lower case', () => {
    expect(campaignCodeOf('?cf=C1')).toBe('c1');
    expect(campaignCodeOf('?utm_source=google&cf=f')).toBe('f');
  });

  it('refuses an absent code, or one of another shape', () => {
    expect(campaignCodeOf('')).toBeNull();
    expect(campaignCodeOf('?cf=')).toBeNull();
    expect(campaignCodeOf('?cf=carte-1')).toBeNull();
    expect(campaignCodeOf('?cf=abcdefghi')).toBeNull();
  });
});

describe('withoutCampaignCode (ANA-07)', () => {
  it('removes cf and keeps the other parameters', () => {
    expect(withoutCampaignCode('?cf=c1')).toBe('');
    expect(withoutCampaignCode('?cf=c1&page=2')).toBe('?page=2');
    expect(withoutCampaignCode('?page=2')).toBe('?page=2');
    expect(withoutCampaignCode('')).toBe('');
  });
});

describe('referrerDomain (ANA-03)', () => {
  it('keeps the domain of the page of origin only', () => {
    expect(referrerDomain('https://www.google.com/search?q=dormir', SITE)).toBe('www.google.com');
  });

  it('answers null for a direct visit, a page of the site, or an address that is no URL', () => {
    expect(referrerDomain('', SITE)).toBeNull();
    expect(referrerDomain('https://ma-voiture-amenagee.fr/eau', SITE)).toBeNull();
    expect(referrerDomain('not an address', SITE)).toBeNull();
  });
});

describe('deviceOf, browserOf, viewportStep (ANA-03)', () => {
  it('reduces the user agent to a family of device and of browser', () => {
    expect([deviceOf(IPHONE), browserOf(IPHONE)]).toEqual(['mobile', 'safari']);
    expect([deviceOf(ANDROID_CHROME), browserOf(ANDROID_CHROME)]).toEqual(['mobile', 'chrome']);
    expect(deviceOf(ANDROID_TABLET)).toBe('tablet');
    expect([deviceOf(WINDOWS_EDGE), browserOf(WINDOWS_EDGE)]).toEqual(['desktop', 'edge']);
    expect(browserOf(FIREFOX)).toBe('firefox');
    expect(browserOf('Unknown')).toBe('other');
  });

  it('reduces the width to its step', () => {
    expect([320, 480, 767, 1279, 1280].map(width => viewportStep(width))).toEqual([
      '<480',
      '<768',
      '<768',
      '<1280',
      '>=1280',
    ]);
  });
});

describe('pageTypeOf, productPlaceOf (ANA-03, ANA-04)', () => {
  it('reads the type of a page that declares none from its path', () => {
    expect(pageTypeOf('/')).toBe('home');
    expect(pageTypeOf('/en')).toBe('home');
    expect(pageTypeOf('/road-trips')).toBe('list');
    expect(pageTypeOf('/qui-suis-je')).toBe('other');
  });

  it('names the place of a click on a product or a list', () => {
    // VISIT-08, DEC-206: the row of lists, the menu of a product of the text and its lists.
    expect(productPlaceOf('selection-row')).toBe('selection-row');
    expect(productPlaceOf('in-text')).toBe('in-text');
    expect(productPlaceOf('article-text')).toBe('in-text');
    expect(productPlaceOf('in-text-selection')).toBe('in-text-selection');
    // DEC-226: a product and a kit of the wall under an article.
    expect(productPlaceOf('wall')).toBe('wall');
    expect(productPlaceOf('wall-selection')).toBe('wall-selection');
    // DEC-248: a product card of a showroom.
    expect(productPlaceOf('showroom')).toBe('showroom');
    expect(productPlaceOf('unknown')).toBe('in-text');
  });
});
