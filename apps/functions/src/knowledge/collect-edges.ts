/**
 * The edges of the anchors: all their outbound edges, and the inbound edges whose source is a candidate of the
 * question, one step without a walk (RET-04, RET-14); then the products that an alternative of an anchor uses
 * (RET-15). An edge to a node that doesn't exist is left out.
 */
import type { TraversedEdge } from '@mva/shared';
import { readNodes, readNodesTargeting, type StoredNode } from '../firestore/nodes.js';

// RET-14: the inbound edges kept for each anchor, and the edges kept in all, the outbound ones first.
export const MAX_INBOUND_EDGES_PER_ANCHOR = 5;
export const MAX_EDGES = 40;

export async function collectEdges(
  anchors: StoredNode[],
  candidateScores: Map<string, number>,
): Promise<{ edges: TraversedEdge[]; droppedEdgeCount: number }> {
  const anchorCodes = new Set(anchors.map(anchor => anchor.code));
  const outboundTargets = [...new Set(anchors.flatMap(anchor => anchor.edgeTargets))];
  const [targets, sources] = await Promise.all([
    readNodes(outboundTargets),
    readNodesTargeting([...anchorCodes]),
  ]);
  const names = new Map([...anchors, ...targets, ...sources].map(node => [node.code, node.name]));

  const outbound = anchors.flatMap(anchor =>
    anchor.edges
      .filter(edge => names.has(edge.target))
      .map(edge => ({
        sourceCode: anchor.code,
        relation: edge.relation,
        targetCode: edge.target,
        description: edge.description,
        ...(!anchorCodes.has(edge.target) && { targetName: names.get(edge.target) ?? '' }),
      })),
  );
  // An inbound edge from another anchor is already an outbound edge.
  const inbound = sources
    .filter(source => !anchorCodes.has(source.code))
    .flatMap(source =>
      source.edges
        .filter(edge => anchorCodes.has(edge.target))
        .map(edge => ({
          sourceCode: source.code,
          relation: edge.relation,
          targetCode: edge.target,
          description: edge.description,
          sourceName: source.name,
        })),
    );
  const kept = keepInboundEdges(inbound, candidateScores, Math.max(0, MAX_EDGES - outbound.length));
  const products = await alternativeProductEdges(anchors, targets);
  const room = Math.max(0, MAX_EDGES - outbound.length - kept.length);
  return {
    edges: [...outbound, ...kept, ...products.slice(0, room)],
    droppedEdgeCount: inbound.length - kept.length,
  };
}

/**
 * RET-15, DEC-354: the products (`UTILISE`) of the nodes that an anchor names as its alternative (`ALTERNATIVE_A`),
 * one step past the anchor: the other way to meet the need of the reader brings its gear (a power station, the
 * alternative of a converter, brings the power station of the author). Neither the parents nor the children: tried
 * on a month of answers, their products were mostly unrelated to the question.
 */
async function alternativeProductEdges(
  anchors: StoredNode[],
  targets: StoredNode[],
): Promise<TraversedEdge[]> {
  const anchorCodes = new Set(anchors.map(anchor => anchor.code));
  const alternativeCodes = new Set(
    anchors.flatMap(anchor =>
      anchor.edges.filter(edge => edge.relation === 'ALTERNATIVE_A').map(edge => edge.target),
    ),
  );
  const alternatives = targets.filter(
    node => alternativeCodes.has(node.code) && !anchorCodes.has(node.code),
  );
  const used = alternatives.flatMap(alternative =>
    alternative.edges
      .filter(edge => edge.relation === 'UTILISE')
      .map(edge => ({ alternative, edge })),
  );
  if (used.length === 0) return [];
  const products = await readNodes([...new Set(used.map(item => item.edge.target))]);
  const names = new Map(products.map(product => [product.code, product.name]));
  return used
    .filter(item => names.has(item.edge.target))
    .map(item => ({
      sourceCode: item.alternative.code,
      relation: item.edge.relation,
      targetCode: item.edge.target,
      description: item.edge.description,
      sourceName: item.alternative.name,
      targetName: names.get(item.edge.target) ?? '',
    }));
}

/**
 * RET-04, RET-14: the inbound edges whose source is a candidate of the question, best source first, at most
 * MAX_INBOUND_EDGES_PER_ANCHOR for each anchor and `room` in all. A source that is not even among the nearest
 * nodes of the question, or that its exclusions left out (RET-13), brings nothing to it.
 */
export function keepInboundEdges(
  inbound: TraversedEdge[],
  candidateScores: Map<string, number>,
  room: number,
): TraversedEdge[] {
  const perAnchor = new Map<string, number>();
  const kept: TraversedEdge[] = [];
  const ranked = inbound
    .filter(edge => candidateScores.has(edge.sourceCode))
    .toSorted(
      (first, second) =>
        (candidateScores.get(second.sourceCode) ?? 0) -
        (candidateScores.get(first.sourceCode) ?? 0),
    );
  for (const edge of ranked) {
    if (kept.length >= room) break;
    const count = perAnchor.get(edge.targetCode) ?? 0;
    if (count >= MAX_INBOUND_EDGES_PER_ANCHOR) continue;
    perAnchor.set(edge.targetCode, count + 1);
    kept.push(edge);
  }
  return kept;
}
