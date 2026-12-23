/**
 * What the corpus alone knows of how a page was made (PUB-28, DEC-375): the names of the notions that its text comes
 * from, the main one first, and the measures taken by the author for a model of car. The site counts the rest (lived
 * experiences, testimonies, sources) in the panels that it shows, so that no number differs from its list.
 */
import { z } from 'zod';

export const pageMethod = z.strictObject({
  notions: z.array(z.string().min(1).max(200)).min(1).max(300),
  ownMeasures: z.number().int().min(0).max(100).default(0),
});
export type PageMethod = z.infer<typeof pageMethod>;

/** The two fields of a page: null for a page without a method, and for a page that the author hasn't reviewed. */
export const methodFields = {
  method: pageMethod.nullable().default(null),
  reviewedOn: z.iso.date().nullable().default(null),
};
