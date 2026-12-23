/**
 * SEO-07, ANA-15: the reads of the files of the crawlers, told to PostHog with the name of the crawler alone.
 */
import { describe, expect, it } from 'vitest';
import { crawlerOf, crawlerReadOf } from './crawler-files';

const PRODUCTION = 'https://ma-voiture-amenagee.fr';

function requestOf(path: string, userAgent?: string): Request {
  const headers: Record<string, string> = userAgent ? { 'user-agent': userAgent } : {};
  return new Request(`${PRODUCTION}${path}`, { headers });
}

describe('crawlerOf (ANA-15)', () => {
  it('names the crawlers by their user agent, the most precise name first', () => {
    expect(
      crawlerOf('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'),
    ).toBe('Googlebot');
    expect(crawlerOf('Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)')).toBe(
      'GPTBot',
    );
    expect(crawlerOf('Mozilla/5.0 (compatible; OAI-SearchBot/1.0)')).toBe('OAI-SearchBot');
    expect(crawlerOf('Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)')).toBe(
      'ClaudeBot',
    );
    expect(crawlerOf('Mozilla/5.0 (compatible; Claude-SearchBot/1.0)')).toBe('Claude-SearchBot');
    expect(crawlerOf('Mozilla/5.0 (compatible; bingbot/2.0)')).toBe('bingbot');
  });

  it('keeps the rest apart from the browsers, without their user agent', () => {
    expect(crawlerOf('Mozilla/5.0 (compatible; SomeNewBot/0.1)')).toBe('other robot');
    expect(crawlerOf(null)).toBe('other robot');
    expect(crawlerOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0')).toBe('other');
  });
});

describe('crawlerReadOf (ANA-15)', () => {
  it('tells the file, its path, and the crawler on production', () => {
    const request = requestOf('/fr/sitemap.xml', 'Mozilla/5.0 (compatible; bingbot/2.0)');
    expect(crawlerReadOf(request, 'sitemap', 'key', PRODUCTION)).toEqual({
      file: 'sitemap',
      path: '/fr/sitemap.xml',
      crawler: 'bingbot',
    });
  });

  it('tells nothing outside production, without the key, or in a test of an agent (ANA-12)', () => {
    expect(
      crawlerReadOf(requestOf('/robots.txt'), 'robots', 'key', 'https://dev.example.fr'),
    ).toBeNull();
    expect(crawlerReadOf(requestOf('/robots.txt'), 'robots', '', PRODUCTION)).toBeNull();
    expect(crawlerReadOf(requestOf('/llms.txt?cf=claude'), 'llms', 'key', PRODUCTION)).toBeNull();
  });
});
