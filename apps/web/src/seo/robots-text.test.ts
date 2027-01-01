/**
 * SEO-01: only the production site lets the crawlers in.
 */
import { describe, expect, it } from 'vitest';
import { robotsText } from './robots-text';

describe('robotsText (SEO-01)', () => {
  it('refuses every crawler outside production', () => {
    expect(robotsText('https://dev.ma-voiture-amenagee.fr')).toBe('User-Agent: *\nDisallow: /\n');
  });

  it('allows the production site, but its private paths, and gives the sitemap (DEC-242)', () => {
    const lines = robotsText('https://ma-voiture-amenagee.fr').split('\n');
    expect(lines.slice(0, 2)).toEqual(['User-Agent: *', 'Allow: /']);
    // DEC-292: a question in the address of the conversation would make a crawler ask the model.
    expect(lines).toEqual(
      expect.arrayContaining([
        'Disallow: /relais/',
        'Disallow: /creer-mon-amenagement?',
        'Disallow: /en/chat-with-leo?',
      ]),
    );
    // /connexion stays crawlable so search engines read its noindex meta tag instead of flagging a robots.txt block.
    expect(lines).not.toContain('Disallow: /connexion');
    // DEC-304: the index of the sitemaps alone, which lists the sitemap of each language.
    expect(lines).toContain('Sitemap: https://ma-voiture-amenagee.fr/sitemap.xml');
  });

  it('refuses the crawler of ElevenLabs on production, and it alone (DEC-444)', () => {
    const groups = robotsText('https://ma-voiture-amenagee.fr').split('\n\n');
    expect(groups).toContain('User-Agent: ElevenlabsCrawler\nDisallow: /');
    expect(groups.filter(group => group.endsWith('\nDisallow: /'))).toHaveLength(1);
  });
});
