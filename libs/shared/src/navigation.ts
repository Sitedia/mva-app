/**
 * The contract of the query get-navigation: what the header of every page shows, written by the publications into one
 * document so that a page reads it at the cost of one read (NAV-06).
 */
import { z } from 'zod';

const navigationShowroom = z.object({ code: z.string(), name: z.string() });

export const getNavigationAnswer = z.object({
  roadtrips: z.boolean(),
  testimonies: z.boolean(),
  /** The showrooms of « Showrooms », in their order. */
  showrooms: z.array(navigationShowroom),
  /**
   * DEC-237: the size of the knowledge, counted by the corpus at its publication; null before its first count, and
   * when it has another shape (an older publication), so that the navigation never fails for it.
   */
  knowledge: z
    .object({
      concepts: z.number(),
      testimonies: z.number(),
      relations: z.number(),
      /** PART-02, DEC-380: none from an older corpus. */
      visits: z.number().optional(),
    })
    .nullable()
    .default(null)
    .catch(null),
});
export type GetNavigationAnswer = z.infer<typeof getNavigationAnswer>;
