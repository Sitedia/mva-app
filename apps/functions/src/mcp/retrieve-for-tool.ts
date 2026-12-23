/**
 * The answer of the MCP tool retrieve (MCPA-20, DEC-344): the knowledge that the chat reads, with what an agent needs
 * to judge and to cite it: whether the base answers the question, the rules in play, the scores, the sources, and the
 * address of each page. An empty field is left out, and a passage that several anchors repeat is given once.
 */
import type { RetrieveInput } from '@mva/shared';
import { readComplianceRules } from '../firestore/compliance-rules.js';
import { rulesInPlay, withArticles } from '../knowledge/compliance.js';
import { relevantKnowledge } from '../knowledge/judge-relevance.js';
import { retrieveKnowledge } from '../knowledge/retrieve-knowledge.js';
import { GUIDES_URL } from '../site-addresses.js';

// A shorter passage (« la condensation ») is a fact of its node, not a story told twice.
const MIN_REPEATED_LENGTH = 80;

export async function retrieveForTool(input: RetrieveInput) {
  const [retrieval, stored] = await Promise.all([retrieveKnowledge(input), readComplianceRules()]);
  const knowledge = relevantKnowledge(retrieval);
  const inPlay = await withArticles(rulesInPlay(stored?.rules ?? [], knowledge, input.queryText));
  const given = new Set<string>();
  return {
    relevance: retrieval.relevance,
    rules: inPlay.map(rule => ({
      code: rule.code,
      category: rule.category,
      rule: rule.rule,
      ...(rule.instead && { instead: rule.instead }),
      warning: rule.warning,
      ...(rule.articlePath && { page: `${GUIDES_URL}${rule.articlePath}` }),
    })),
    anchorNodes: knowledge.anchorNodes.map((node, index) => {
      const { sources = [], url } = retrieval.anchorSources[index] ?? {};
      return {
        code: node.code,
        type: node.type,
        name: node.name,
        score: retrieval.anchorScores[index]?.score ?? 0,
        description: withoutRepeats(node.description, given),
        ...(Object.keys(node.properties).length > 0 && { properties: node.properties }),
        ...(sources.length > 0 && { sources }),
        ...(url && { url }),
      };
    }),
    ...(knowledge.situation && { situation: knowledge.situation }),
    traversedEdges: knowledge.traversedEdges,
    communitySummaries: knowledge.communitySummaries,
    rerankedChapters: knowledge.rerankedChapters.map((chapter, index) => ({
      ...chapter,
      score: retrieval.chapterScores[index] ?? 0,
      page: `${GUIDES_URL}/${chapter.document}`,
    })),
    cutoffs: knowledge.cutoffs,
  };
}

/**
 * The text of a node without the long passages that an earlier anchor gave: the corpus writes a story under every
 * subject that it speaks of (« Retours d'expérience : … ; … »). `given` collects the passages.
 */
export function withoutRepeats(description: string, given: Set<string>): string {
  return description
    .split('\n')
    .map(line => {
      const [label, text] = splitLabel(line);
      const passages = text.split(' ; ');
      const kept = passages.filter(passage => {
        const key = passage.trim().replace(/\.$/, '');
        if (key.length < MIN_REPEATED_LENGTH) return true;
        const isRepeated = given.has(key);
        given.add(key);
        return !isRepeated;
      });
      return kept.length > 0 ? `${label}${kept.join(' ; ')}` : '';
    })
    .filter(line => line !== '')
    .join('\n');
}

function splitLabel(line: string): [string, string] {
  const end = line.indexOf(' : ');
  return end === -1 ? ['', line] : [line.slice(0, end + 3), line.slice(end + 3)];
}
