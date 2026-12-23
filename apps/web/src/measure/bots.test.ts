import { describe, expect, it } from 'vitest';
import { isRobot } from './bots';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

describe('isRobot (ANA-01)', () => {
  it('drops the known robots and a request without a user agent', () => {
    expect(
      isRobot('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'),
    ).toBe(true);
    expect(isRobot('Mozilla/5.0 (Linux) Chrome-Lighthouse')).toBe(true);
    expect(isRobot('curl/8.4.0')).toBe(true);
    expect(isRobot(null)).toBe(true);
  });

  it('keeps a browser', () => {
    expect(isRobot(IPHONE)).toBe(false);
  });
});
