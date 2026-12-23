/**
 * SEO-02, DEC-271: every page gives its address, the name of the site, its language, and an image to share.
 */
import { describe, expect, it } from 'vitest';
import { messagesOf } from '@/messages/all';
import { SHARE_IMAGE, openGraphOf, twitterOf } from './open-graph';

describe('openGraphOf (DEC-271)', () => {
  it('gives the address of the page, the name of the site, and the fallback image', () => {
    expect(openGraphOf('/savoir', { title: 'Base' })).toMatchObject({
      url: '/savoir',
      siteName: 'Ma Voiture Aménagée',
      locale: 'fr_FR',
      type: 'website',
      title: 'Base',
      images: [SHARE_IMAGE],
    });
  });

  it('keeps the image and the dates of an article', () => {
    const image = { url: '/images/jogger.webp', width: 1280, height: 720 };
    expect(
      openGraphOf('/guides-pratiques/dacia-jogger', { images: [image] }, { modifiedTime: 'x' }),
    ).toMatchObject({ type: 'article', images: [image], modifiedTime: 'x' });
  });
});

describe('twitterOf (DEC-282)', () => {
  it('always keeps summary_large_image and falls back to the site share image', () => {
    expect(twitterOf({ title: 'Test', images: [] })).toEqual({
      card: 'summary_large_image',
      title: 'Test',
      images: [SHARE_IMAGE],
    });
  });
});

describe('the image to share of the site (DEC-357)', () => {
  it('describes the photo of the author, not the name of the site', () => {
    expect(SHARE_IMAGE.alt).toContain('SUV gris aménagé');
    expect(SHARE_IMAGE.alt).not.toBe('Ma Voiture Aménagée');
  });

  it('gives its text in the language of the page, in Open Graph and on Twitter', () => {
    const site = messagesOf('en').site;
    const [image] = openGraphOf('/en', {}, undefined, site).images as { alt: string }[];
    expect(image?.alt).toBe(site.shareImageAlt);
    expect(twitterOf({}, site).images).toEqual([{ ...SHARE_IMAGE, alt: site.shareImageAlt }]);
  });

  it('gives a text to the image in every language', () => {
    for (const language of ['fr', 'en', 'de', 'es', 'it', 'nl', 'pl', 'pt'] as const) {
      expect(messagesOf(language).site.shareImageAlt.length).toBeGreaterThan(40);
    }
  });
});
