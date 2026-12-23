/**
 * The contract of the event journal: the query list-events that the corpus reads (event specification).
 */
import { z } from 'zod';

export const EVENT_ACTORS = ['ADMINISTRATOR', 'SITE'] as const;
export type EventActor = (typeof EVENT_ACTORS)[number];

// MCPP-07: a call of the tool of the public MCP server (the application ChatGPT, DEC-295) is a question of origin MCP.
export const QUESTION_ORIGINS = ['CHAT', 'SEARCH', 'MCP'] as const;
export type QuestionOrigin = (typeof QUESTION_ORIGINS)[number];

export const listEventsInput = z.strictObject({
  after: z.number().int().min(0).optional(),
  types: z
    .array(
      z
        .string()
        .regex(/^[A-Za-z]+Event$/)
        .max(64),
    )
    .max(20)
    .optional(),
  actors: z.array(z.enum(EVENT_ACTORS)).max(2).optional(),
  // EVT-14: a window of time, its start included and its end excluded, so that one day reads without the whole journal.
  occurredAfter: z.iso.datetime({ offset: true }).optional(),
  occurredBefore: z.iso.datetime({ offset: true }).optional(),
  limit: z.number().int().min(1).max(200).default(100),
});
export type ListEventsInput = z.infer<typeof listEventsInput>;

export type EventItem = {
  position: number;
  occurredAt: string;
  type: string;
  actor: EventActor;
  origin: QuestionOrigin | null;
  payload: Record<string, unknown>;
};

export type ListEventsAnswer = {
  items: EventItem[];
  next: number | null;
};
