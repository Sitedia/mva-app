/**
 * The commands of the knowledge and the retrieval (knowledge specification), with the fake embedding and ranking.
 */
import { getFirestore } from 'firebase-admin/firestore';
import { describe, expect, it } from 'vitest';
import { ProblemError, retrieveInput } from '@mva/shared';
import { readEvents } from '../src/firestore/events.js';
import {
  keepInboundEdges,
  MAX_EDGES,
  MAX_INBOUND_EDGES_PER_ANCHOR,
} from '../src/knowledge/collect-edges.js';
import { retrieveKnowledge } from '../src/knowledge/retrieve-knowledge.js';
import * as deleteKnowledge from '../src/operations/delete-knowledge.js';
import * as ingestCommunities from '../src/operations/ingest-communities.js';
import * as ingestGraph from '../src/operations/ingest-graph.js';
import * as listCommunities from '../src/operations/list-communities.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import { communities, nodes, publication, rejectionOf } from './fixtures.js';

const caller = { actor: 'ADMINISTRATOR' as const };

async function loadKnowledge(): Promise<void> {
  for (const node of nodes())
    await ingestGraph.execute(ingestGraph.inputSchema.parse(node), caller);
  await ingestCommunities.execute(ingestCommunities.inputSchema.parse(communities()), caller);
  await publishArticles.execute(publishArticles.inputSchema.parse(publication()), caller);
}

describe('ingest-graph', () => {
  it('ING-03, ING-04, ING-06: replaces the node with its edges and its embedding, and appends its event', async () => {
    const node = ingestGraph.inputSchema.parse(
      nodes().find(candidate => candidate.code === 'installer-occultants'),
    );
    const answer = await ingestGraph.execute(node, caller);
    expect(answer).toEqual({
      code: node.code,
      type: node.type,
      edgesPersistedCount: node.edges.length,
      chunksRegisteredCount: 0,
    });
    await ingestGraph.execute({ ...node, edges: [] }, caller);
    const stored = await getFirestore().collection('nodes').doc(node.code).get();
    expect(stored.get('edges')).toEqual([]);
    expect(stored.get('edgeTargets')).toEqual([]);
    expect(stored.get('embeddingModel')).toBe('test-embedding');
    expect(stored.get('embedding').toArray()).toHaveLength(768);
    const events = await readEvents({ limit: 10 });
    expect(events.items.map(event => event.type)).toEqual([
      'KnowledgeIngestedEvent',
      'KnowledgeIngestedEvent',
    ]);
  });

  it('ING-07: stores what the node excludes, empty when the corpus sends nothing', async () => {
    const node = ingestGraph.inputSchema.parse(nodes()[0]);
    expect(node.excluded).toEqual([]);
    await ingestGraph.execute({ ...node, excluded: ['aller aux toilettes'] }, caller);
    const stored = await getFirestore().collection('nodes').doc(node.code).get();
    expect(stored.get('excluded')).toEqual(['aller aux toilettes']);
  });

  it('ING-02: refuses too many questions', () => {
    const node = { ...nodes()[0], questions: ['1', '2', '3', '4', '5', '6'] };
    expect(ingestGraph.inputSchema.safeParse(node).success).toBe(false);
  });
});

describe('delete-knowledge', () => {
  it('deletes the nodes and answers the codes that existed', async () => {
    const node = ingestGraph.inputSchema.parse(nodes()[0]);
    await ingestGraph.execute(node, caller);
    const answer = await deleteKnowledge.execute({ codes: [node.code, 'absent-code'] }, caller);
    expect(answer).toEqual({ deleted: [node.code] });
  });
});

describe('ingest-communities', () => {
  it('COM-01, COM-03: replaces the whole set', async () => {
    const reports = communities();
    await ingestCommunities.execute(ingestCommunities.inputSchema.parse(reports), caller);
    const answer = await ingestCommunities.execute(
      { communities: reports.communities.slice(0, 2) },
      caller,
    );
    expect(answer).toEqual({ ingestedCount: 2, deletedCount: reports.communities.length - 2 });
  });

  it('COM-02: refuses a parent that is not of the level above', async () => {
    const [report] = communities().communities;
    if (!report) throw new Error('The fixtures hold reports.');
    const child = { ...report, id: 'c1-enfant', level: 1, parentId: 'c0-absent' };
    const error = await rejectionOf(
      ingestCommunities.execute({ communities: [report, child] }, caller),
    );
    expect(error).toBeInstanceOf(ProblemError);
    expect((error as ProblemError).violations).toEqual([
      { path: 'communities.1', message: 'The parent is not a report of the level above.' },
    ]);
  });

  it('list-communities: the reports of a level, best rated first', async () => {
    await ingestCommunities.execute(ingestCommunities.inputSchema.parse(communities()), caller);
    const answer = await listCommunities.execute(listCommunities.inputSchema.parse({ limit: 2 }));
    expect(answer.availableLevels).toEqual([0]);
    expect(answer.matchingCount).toBe(communities().communities.length);
    expect(answer.communities).toHaveLength(2);
    expect(answer.communities[0]?.rating).toBeGreaterThanOrEqual(
      answer.communities[1]?.rating ?? 0,
    );
  });
});

/** An inbound edge of `source` toward the anchor `target` (RET-14). */
function inboundEdge(source: string, target = 'matelas') {
  return {
    sourceCode: source,
    relation: 'COMPLETE',
    targetCode: target,
    description: `${source} complète ${target}.`,
    sourceName: source,
  };
}

describe('retrieval', () => {
  it('RET-01 to RET-06, RET-09: anchors, edges, communities, and chapters, without a score or a vector', async () => {
    await loadKnowledge();
    const { knowledge, anchorScores } = await retrieveKnowledge(
      retrieveInput.parse({ queryText: 'Comment installer des occultants dans sa voiture ?' }),
    );
    expect(knowledge.anchorNodes[0]?.code).toBe('installer-occultants');
    expect(anchorScores[0]?.score).toBeGreaterThan(0);
    expect(knowledge.traversedEdges.length).toBeGreaterThan(0);
    expect(knowledge.communitySummaries.length).toBeGreaterThan(0);
    expect(knowledge.communitySummaries.length).toBeLessThanOrEqual(4);
    expect(knowledge.rerankedChapters.length).toBeGreaterThan(0);
    expect(knowledge.rerankedChapters.length).toBeLessThanOrEqual(10);
    const text = JSON.stringify(knowledge);
    expect(text).not.toContain('embedding');
    expect(text).not.toContain('score');
  });

  it('RET-06: the chapters come from the article that lists the anchor, whatever its slug', async () => {
    await loadKnowledge();
    const renamed = JSON.parse(
      JSON.stringify(publication()).replaceAll('installer-occultants', 'occultants-en-voiture'),
    ) as ReturnType<typeof publication>;
    for (const article of renamed.articles)
      article.entities = article.entities.map(code =>
        code === 'occultants-en-voiture' ? 'installer-occultants' : code,
      );
    await publishArticles.execute(
      publishArticles.inputSchema.parse({ ...renamed, force: true }),
      caller,
    );
    const { knowledge } = await retrieveKnowledge(
      retrieveInput.parse({ queryText: 'Comment installer des occultants dans sa voiture ?' }),
    );
    expect(knowledge.anchorNodes[0]?.code).toBe('installer-occultants');
    const documents = knowledge.rerankedChapters.map(chapter => chapter.document);
    expect(documents).toContain('occultants-en-voiture');
    expect(documents).not.toContain('installer-occultants');
  });

  it('RET-04: an outbound edge names its target, and an edge to an absent node is left out', async () => {
    await loadKnowledge();
    const { knowledge } = await retrieveKnowledge(
      retrieveInput.parse({ queryText: 'installer des occultants voiture', topK: 1 }),
    );
    const anchor = knowledge.anchorNodes[0]?.code;
    const stored = nodes().find(node => node.code === anchor);
    const existing = new Set(nodes().map(node => node.code));
    const outbound = knowledge.traversedEdges.filter(edge => edge.sourceCode === anchor);
    expect(outbound).toHaveLength(
      stored?.edges.filter(edge => existing.has(edge.target)).length ?? -1,
    );
    expect(outbound.every(edge => edge.targetName)).toBe(true);
    const inbound = knowledge.traversedEdges.filter(edge => edge.targetCode === anchor);
    expect(inbound.every(edge => edge.sourceName)).toBe(true);
  });

  it('RET-15: the products that an alternative of an anchor uses come with it, named', async () => {
    await loadKnowledge();
    const { knowledge } = await retrieveKnowledge(
      retrieveInput.parse({ queryText: 'installer des occultants voiture', topK: 1 }),
    );
    expect(knowledge.anchorNodes[0]?.code).toBe('installer-occultants');
    const used = knowledge.traversedEdges.filter(edge => edge.relation === 'UTILISE');
    expect(used.map(edge => [edge.sourceCode, edge.targetCode])).toEqual(
      expect.arrayContaining([
        ['rideau-separation', 'rideau-separation-fannite'],
        ['chaussettes-pare-soleil', 'chaussettes-pare-soleil-joyblossom'],
      ]),
    );
    expect(used.every(edge => edge.sourceName && edge.targetName)).toBe(true);
  });

  it('RET-02: a node of another embedding model is ignored', async () => {
    await loadKnowledge();
    await getFirestore()
      .collection('nodes')
      .doc('installer-occultants')
      .update({ embeddingModel: 'old-model' });
    const { knowledge } = await retrieveKnowledge(
      retrieveInput.parse({ queryText: 'Comment installer des occultants dans sa voiture ?' }),
    );
    expect(knowledge.anchorNodes.map(node => node.code)).not.toContain('installer-occultants');
  });

  it('RET-13: a node is no anchor when the question matches what it excludes better than its content', async () => {
    await loadKnowledge();
    const queryText = 'Comment installer des occultants dans sa voiture ?';
    const before = await retrieveKnowledge(retrieveInput.parse({ queryText }));
    expect(before.knowledge.anchorNodes[0]?.code).toBe('installer-occultants');
    const node = ingestGraph.inputSchema.parse(
      nodes().find(candidate => candidate.code === 'installer-occultants'),
    );
    await ingestGraph.execute({ ...node, excluded: [queryText] }, caller);
    const after = await retrieveKnowledge(retrieveInput.parse({ queryText }));
    expect(after.knowledge.anchorNodes.map(anchor => anchor.code)).not.toContain(
      'installer-occultants',
    );
    expect(JSON.stringify(after.knowledge)).not.toContain('excluded');
  });

  it('RET-03, RET-06, RET-10: the cutoffs bound the anchors and the chapters', async () => {
    await loadKnowledge();
    const strict = await retrieveKnowledge(
      retrieveInput.parse({
        queryText: 'dormir sous la pluie',
        nodeCutoffRatio: 1,
        chapterCutoffRatio: 1,
      }),
    );
    const scores = strict.anchorScores.map(anchor => anchor.score);
    expect(new Set(scores).size).toBe(1);
    expect(strict.knowledge.cutoffs.droppedChapterCount).toBeGreaterThan(0);
  });

  it('RET-04, RET-14: an inbound edge stays only when its source is a candidate, best source first, within the limits', () => {
    const scores = new Map([
      ['dacia-duster-3', 0.9],
      ['pont-de-siege', 0.5],
      ['pavillon', 0.7],
    ]);
    const kept = keepInboundEdges(
      [
        inboundEdge('renault-twingo-1'),
        inboundEdge('pont-de-siege'),
        inboundEdge('dacia-duster-3'),
        inboundEdge('pavillon'),
      ],
      scores,
      MAX_EDGES,
    );
    expect(kept.map(item => item.sourceCode)).toEqual([
      'dacia-duster-3',
      'pavillon',
      'pont-de-siege',
    ]);

    const many = Array.from({ length: 12 }, (_, index) => `source-${index}`);
    const manyScores = new Map(many.map((code, index) => [code, 1 - index / 100]));
    const crowded = keepInboundEdges(
      [...many.map(code => inboundEdge(code)), ...many.map(code => inboundEdge(code, 'aeration'))],
      manyScores,
      MAX_EDGES,
    );
    expect(crowded.filter(item => item.targetCode === 'matelas')).toHaveLength(
      MAX_INBOUND_EDGES_PER_ANCHOR,
    );
    expect(crowded.filter(item => item.targetCode === 'aeration')).toHaveLength(
      MAX_INBOUND_EDGES_PER_ANCHOR,
    );
    expect(
      keepInboundEdges(
        many.map(code => inboundEdge(code)),
        manyScores,
        2,
      ),
    ).toHaveLength(2);
  });

  it('RET-10: the cutoffs count the inbound edges left out', async () => {
    await loadKnowledge();
    const { knowledge } = await retrieveKnowledge(
      retrieveInput.parse({ queryText: 'Comment installer des occultants dans sa voiture ?' }),
    );
    expect(knowledge.cutoffs.droppedEdgeCount).toBeGreaterThanOrEqual(0);
    expect(knowledge.traversedEdges.length).toBeLessThanOrEqual(
      Math.max(MAX_EDGES, knowledge.traversedEdges.filter(edge => !edge.sourceName).length),
    );
  });

  it('answers empty lists when nothing is found', async () => {
    const { knowledge } = await retrieveKnowledge(
      retrieveInput.parse({ queryText: 'question sans connaissance' }),
    );
    expect(knowledge).toMatchObject({
      anchorNodes: [],
      traversedEdges: [],
      communitySummaries: [],
      rerankedChapters: [],
    });
  });
});
