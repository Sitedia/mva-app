/**
 * A request of the logs, and what it is: a page or a file, a crawler that gives its name or a browser. The address
 * serves the checks in memory and is never kept (WATCH-03).
 */
export type LoggedRequest = {
  at: number;
  method: string;
  path: string;
  isPrefetch: boolean;
  status: number | null;
  latencyMs: number | null;
  requestBytes: number;
  responseBytes: number;
  isCacheHit: boolean;
  agent: string;
  address: string;
  /** The service of Cloud Run, or null for a request of the CDN. */
  service: string | null;
};

const CRAWLER_NAMES = [
  'Googlebot-Image',
  'Googlebot',
  'Google-InspectionTool',
  'GoogleOther',
  'AdsBot-Google',
  'Storebot-Google',
  'bingbot',
  'Applebot',
  'DuckDuckBot',
  'DuckAssistBot',
  'YandexBot',
  'Qwantbot',
  'PetalBot',
  'Baiduspider',
  'ExaSearchBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'Perplexity-User',
  'PerplexityBot',
  'MistralAI',
  'meta-externalagent',
  'meta-webindexer',
  'meta-externalfetcher',
  'Amazonbot',
  'Bytespider',
  'CCBot',
  'AhrefsBot',
  'SemrushBot',
  'MJ12bot',
  'DotBot',
  'facebookexternalhit',
];
const TOOL = /^$|curl|wget|python|go-http|java\/|axios|node-fetch|httpclient|okhttp/i;
const UNNAMED_CRAWLER =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|scan|google-|meta-external/i;
const PROBE = /\/\.(env|git|aws|ssh)|\.php\d?$|\/wp-|\/phpmyadmin/i;
const NOT_PAGES = new Set([
  '_next',
  'images',
  'icon',
  'apple-icon',
  'relais',
  'mesure',
  'api',
  '.well-known',
  'mcp',
  'markdown',
  '__firebaseapphosting',
  '__',
]);

export function isTool(agent: string): boolean {
  return TOOL.test(agent);
}

/** The name that a crawler gives itself, or null for a browser. */
export function crawlerOf(agent: string): string | null {
  const lowered = agent.toLowerCase();
  const known = CRAWLER_NAMES.find(name => lowered.includes(name.toLowerCase()));
  if (known) return known;
  if (isTool(agent)) return 'tool';
  if (!UNNAMED_CRAWLER.test(agent)) return null;
  // The name comes from outside: letters, digits, and dashes only.
  return /[\w-]*(?:bot|crawler|spider)[\w-]*/i.exec(agent)?.[0].slice(0, 40) ?? 'unnamed crawler';
}

export function isKnownCrawler(name: string): boolean {
  return name === 'tool' || CRAWLER_NAMES.includes(name);
}

export function isProbe(path: string): boolean {
  return PROBE.test(path);
}

export function isPage(request: LoggedRequest): boolean {
  const segments = request.path.split('/').filter(Boolean);
  return (
    request.method === 'GET' &&
    !request.isPrefetch &&
    !NOT_PAGES.has(segments[0] ?? '') &&
    !(segments.at(-1) ?? '').includes('.')
  );
}

/** A page given to its reader. */
export function isPageRead(request: LoggedRequest): boolean {
  return (request.status === 200 || request.status === 304) && isPage(request);
}

export function isFailure(request: LoggedRequest): boolean {
  return request.status === null || request.status >= 500;
}
