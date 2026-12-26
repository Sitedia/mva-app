/**
 * The secrets of the functions, in Secret Manager (SEC-10). The local functions read the ones of DEV (SEC-12).
 */
import { defineSecret } from 'firebase-functions/params';

export const administratorKeyDigest = defineSecret('ADMIN_KEY_DIGEST');

/** SEC-42: the key that reads and writes nothing, for an agent that reads the texts of the visitors. */
export const readingKeyDigest = defineSecret('READING_KEY_DIGEST');

export const visitorDigestSecret = defineSecret('VISITOR_DIGEST_SECRET');

/** INSPECT-01, DEC-391: the accounts of the administrators, separated by commas. */
export const administratorEmails = defineSecret('ADMINISTRATOR_EMAILS');

/** SEC-44: the key of the MCP server of the watch, which reads totals and writes nothing. */
export const watchKeyDigest = defineSecret('WATCH_KEY_DIGEST');
