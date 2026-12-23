/**
 * The access token of a call of the public MCP server (MCPP-02, DEC-295): a JWT that the tenant of Auth0 signs for
 * ChatGPT, checked before the body is read: its signature by the public keys of the tenant, its issuer, its audience
 * (the address of the server), and its expiry; the right `knowledge:read` is only logged when missing.
 */
import { logger } from 'firebase-functions';
import { createRemoteJWKSet, errors, jwtVerify, type JWTVerifyGetKey } from 'jose';
import { settings } from '../settings.js';

export const SCOPE = 'knowledge:read';

let remoteKeys: JWTVerifyGetKey | undefined;

/** The public keys of the tenant, read once and refreshed by jose when a token names an unknown key. */
export function keysOfTenant(): JWTVerifyGetKey {
  remoteKeys ??= createRemoteJWKSet(
    new URL('.well-known/jwks.json', settings.mcpAuthorizationServer),
  );
  return remoteKeys;
}

/** The subject of a valid token (`google-oauth2|…`), or null for a missing, invalid, or insufficient one. */
export async function verifyToken(
  authorization: string | undefined,
  keys: JWTVerifyGetKey,
): Promise<string | null> {
  const token = /^Bearer\s+(\S+)$/i.exec(authorization ?? '')?.[1];
  if (!token) return refused('missing');
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: settings.mcpAuthorizationServer,
      audience: settings.mcpResource,
      algorithms: ['RS256'],
    });
    // MCPP-02 (2026-12-07): the audience binds the token to this server; a token without the right, which ChatGPT may
    // not ask for, is accepted and only logged.
    if (!hasScope(payload['scope'], payload['permissions'])) {
      logger.info('Public MCP token without the right knowledge:read', { scope: payload['scope'] });
    }
    return typeof payload.sub === 'string' && payload.sub.length > 0
      ? payload.sub
      : refused('subject');
  } catch (error) {
    // MCPP-02: the reason of the refusal, never the token (an opaque token of Auth0 is a JWE: `ERR_JWS_INVALID`).
    const claim = error instanceof errors.JWTClaimValidationFailed ? error.claim : undefined;
    const code = error instanceof errors.JOSEError ? error.code : 'unknown';
    return refused(code, { claim });
  }
}

function refused(reason: string, details: Record<string, unknown> = {}): null {
  logger.warn('Public MCP token refused', { reason, ...details });
  return null;
}

// Auth0 gives the rights in `scope` (a list separated by spaces) and, with RBAC, in `permissions`.
function hasScope(scope: unknown, permissions: unknown): boolean {
  const isInScope = typeof scope === 'string' && scope.split(' ').includes(SCOPE);
  return isInScope || (Array.isArray(permissions) && permissions.includes(SCOPE));
}
