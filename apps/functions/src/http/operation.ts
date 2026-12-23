/**
 * The shape of an operation (CODE-01): its input schema and its function `execute`, and the caller that a route
 * passes to it.
 */
import type { z } from 'zod';
import type { EventActor } from '@mva/shared';

/** What a route knows of its caller. The reader is identified by the operations that need it (READ-03). */
export type Caller = {
  actor: EventActor;
  readerSession?: string;
  visitorAddress?: string;
};

export type Operation = {
  inputSchema: z.ZodType;
  // A method, whose parameters TypeScript compares both ways, so that each operation declares its own input type.
  execute(input: unknown, caller: Caller): Promise<unknown>;
};
