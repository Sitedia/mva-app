/**
 * DEC-379: reads an answer of the function `site`. During a deployment, the new functions answer the site still in
 * place for a few minutes: a field that this version doesn't know yet is left out, instead of failing the whole page
 * (500 on every sheet for seven minutes, on 2026-12-22). Any other difference stays an error.
 */
import type { z } from 'zod';

export function parseAnswer<T>(schema: z.ZodType<T>, answer: unknown): T {
  const result = schema.safeParse(answer);
  if (result.success) return result.data;
  const unknownKeys = result.error.issues.flatMap(issue =>
    issue.code === 'unrecognized_keys' ? issue.keys.map(key => ({ path: issue.path, key })) : [],
  );
  const known = structuredClone(answer);
  for (const { path, key } of unknownKeys) removeKey(known, path, key);
  // Without an unknown field, or with another difference beside it, this throws.
  return schema.parse(known);
}

function removeKey(root: unknown, path: PropertyKey[], key: string): void {
  let owner = root as Record<PropertyKey, unknown> | undefined;
  for (const step of path) owner = owner?.[step] as Record<PropertyKey, unknown> | undefined;
  if (owner) delete owner[key];
}
