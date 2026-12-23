/**
 * The retrieval of a question of the chat (FAC-05, DEC-290): the retrieval of every client, whose sheet of situation
 * reads the words of the question; when they read nothing, the chat model reads the situation beside the retrieval,
 * and the sheet is computed again with what it read. The retrieval itself never calls a model (RET-07).
 *
 * FAC-07, DEC-292: in a conversation, the sheet reads the situation in every message of the reader, and keeps the
 * decisions of the earlier turns: « En hiver », the answer to « pour quelle saison ? », still chooses the sleeping bag.
 * The sheet then lists the precisions that Léo asks before advising (`a_preciser`).
 */
import type { RetrieveInput } from '@mva/shared';
import { readFacetIndex } from '../firestore/facets.js';
import { pendingPrecisions } from './facet-precisions.js';
import { buildSheet } from './facet-sheet.js';
import { readSituation } from './facet-words.js';
import { readSituationWithModel } from './read-situation-with-model.js';
import { retrieveKnowledge, type Retrieval } from './retrieve-knowledge.js';

/** The earlier turns of a conversation: the messages of the reader, and the decisions that their sheets held. */
export type EarlierTurns = { questions: string[]; decisions: string[] };

const NO_TURNS: EarlierTurns = { questions: [], decisions: [] };

export async function retrieveForChat(
  input: RetrieveInput,
  earlier: EarlierTurns = NO_TURNS,
): Promise<Retrieval> {
  const index = await readFacetIndex();
  const text = [...earlier.questions, input.queryText].join('\n');
  const said = index ? readSituation(index, text, []).situation : {};
  const reading =
    index && Object.keys(said).length === 0
      ? readSituationWithModel(index, text)
      : Promise.resolve({});
  const [retrieval, read] = await Promise.all([retrieveKnowledge(input), reading]);
  if (!index) return retrieval;
  const anchors = [...retrieval.knowledge.anchorNodes.map(node => node.code), ...earlier.decisions];
  const sheet = buildSheet(index, text, anchors, read);
  return {
    ...retrieval,
    knowledge: {
      ...retrieval.knowledge,
      situation: { ...sheet, a_preciser: pendingPrecisions(index, sheet) },
    },
  };
}
