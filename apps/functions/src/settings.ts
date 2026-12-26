/**
 * Every setting of the functions, read from the environment and checked once at startup (SEC-11). The values
 * common to the environments are in `.env`; the ones of one environment in `.env.<project>`. The secrets are not
 * settings: they are read with `defineSecret` (index.ts).
 */
import { z } from 'zod';

const positiveInteger = z.coerce.number().int().min(1).max(1_000_000);

const environmentSchema = z.object({
  GCLOUD_PROJECT: z.string().min(1),
  VERTEX_AI_LOCATION: z.string().min(2),
  CHAT_MODEL_LOCATION: z.string().min(2),
  RANKING_LOCATION: z.string().min(2),
  EMBEDDING_MODEL: z.string().min(1),
  RANKING_MODEL: z.string().min(1),
  CHAT_MODEL: z.string().min(1),
  CHAT_FALLBACK_MODEL: z.string().min(1),
  // DEC-397: the instances of `site` that stay ready without a request; each one is billed.
  SITE_MIN_INSTANCES: z.coerce.number().int().min(0).max(10),
  SITE_MAX_INSTANCES: positiveInteger,
  CHAT_VISITOR_QUOTA: positiveInteger,
  CHAT_READER_QUOTA: positiveInteger,
  SEARCH_VISITOR_QUOTA: positiveInteger,
  SEARCH_READER_QUOTA: positiveInteger,
  CHAT_DAILY_CEILING: positiveInteger,
  SEARCH_DAILY_CEILING: positiveInteger,
  // MCPP-07, DEC-295: the calls of the public MCP server, by account and for everyone.
  MCP_READER_QUOTA: positiveInteger,
  MCP_DAILY_CEILING: positiveInteger,
  // MCPP-02, DEC-295: the address of the public MCP server (the audience of its tokens) and the issuer of its tokens,
  // the tenant of Auth0 (`https://<tenant>/`); empty while the tenant doesn't exist: the server then refuses every call.
  MCP_RESOURCE: z.url({ protocol: /^https?$/ }),
  MCP_AUTHORIZATION_SERVER: z.string().default(''),
  QUESTION_RETENTION_DAYS: positiveInteger,
  VISIT_RETENTION_DAYS: positiveInteger,
  BLOCKED_EMAIL_DOMAINS: z.string().default(''),
  // EARN-04: the key of the project of PostHog, public by design, on production only.
  POSTHOG_KEY: z.string().trim().default(''),
});

function readSettings() {
  const parsed = environmentSchema.safeParse(process.env);
  if (!parsed.success) {
    // The message names the settings, never their values.
    const names = parsed.error.issues.map(issue => issue.path.join('.')).join(', ');
    throw new Error(`Missing or malformed settings: ${names}`);
  }
  const environment = parsed.data;
  const project = environment.GCLOUD_PROJECT;
  return {
    project,
    region: 'europe-west9',
    // The names of the bucket and of the service accounts are the ones that OpenTofu creates in every environment.
    mediaBucket: `${project}-media`,
    functionsServiceAccount: `mva-functions@${project}.iam.gserviceaccount.com`,
    // DEC-407: the only account that reads the logs.
    watchServiceAccount: `mva-watch@${project}.iam.gserviceaccount.com`,
    webServiceAccount: `firebase-app-hosting-compute@${project}.iam.gserviceaccount.com`,
    vertexAiLocation: environment.VERTEX_AI_LOCATION,
    chatModelLocation: environment.CHAT_MODEL_LOCATION,
    rankingLocation: environment.RANKING_LOCATION,
    embeddingModel: environment.EMBEDDING_MODEL,
    rankingModel: environment.RANKING_MODEL,
    chatModel: environment.CHAT_MODEL,
    // CHAT-08, DEC-259: the lighter model of a question asked again after a refusal for the quota of CHAT_MODEL.
    chatFallbackModel: environment.CHAT_FALLBACK_MODEL,
    siteMinInstances: environment.SITE_MIN_INSTANCES,
    siteMaxInstances: environment.SITE_MAX_INSTANCES,
    quotas: {
      CHAT: { visitor: environment.CHAT_VISITOR_QUOTA, reader: environment.CHAT_READER_QUOTA },
      SEARCH: {
        visitor: environment.SEARCH_VISITOR_QUOTA,
        reader: environment.SEARCH_READER_QUOTA,
      },
      // MCPP-07: every caller of the public MCP server is signed in; the two values are the same.
      MCP: { visitor: environment.MCP_READER_QUOTA, reader: environment.MCP_READER_QUOTA },
    },
    chatDailyCeiling: environment.CHAT_DAILY_CEILING,
    // QUOTA-11: the searches of every reader in a day.
    searchDailyCeiling: environment.SEARCH_DAILY_CEILING,
    mcpDailyCeiling: environment.MCP_DAILY_CEILING,
    mcpResource: environment.MCP_RESOURCE,
    mcpAuthorizationServer: environment.MCP_AUTHORIZATION_SERVER.trim(),
    questionRetentionDays: environment.QUESTION_RETENTION_DAYS,
    postHogKey: environment.POSTHOG_KEY,
    // EVT-12, VISIT-05: the measures of the audience are kept 25 months at most.
    visitRetentionDays: environment.VISIT_RETENTION_DAYS,
    // READ-08: the domains of throwaway addresses, refused at sign-in.
    blockedEmailDomains: new Set(
      environment.BLOCKED_EMAIL_DOMAINS.split(',')
        .map(domain => domain.trim().toLowerCase())
        .filter(Boolean),
    ),
  };
}

export const settings = readSettings();
