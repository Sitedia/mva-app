/**
 * The command delete-knowledge: deletes nodes that left the corpus (knowledge specification, section 3.2).
 */
import { deleteKnowledgeInput, type DeleteKnowledgeInput } from '@mva/shared';
import { appendEvent } from '../firestore/events.js';
import { deleteNodes } from '../firestore/nodes.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = deleteKnowledgeInput;

export async function execute(
  input: DeleteKnowledgeInput,
  caller: Caller,
): Promise<{ deleted: string[] }> {
  const deleted = await deleteNodes([...new Set(input.codes)]);
  await appendEvent({
    type: 'KnowledgeDeletedEvent',
    actor: caller.actor,
    origin: null,
    payload: { codes: deleted },
  });
  return { deleted };
}
