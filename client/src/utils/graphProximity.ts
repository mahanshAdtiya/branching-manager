import { Position, MarkerType, type Node, type Edge } from '@xyflow/react';

type SafeInternalNode = Node & {
  measured?: {
    width?: number;
    height?: number;
  };
  internals?: {
    positionAbsolute?: { x: number; y: number };
  };
};

type EdgeParams = {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  sourcePos: Position;
  targetPos: Position;
};

// Helper to safely extract values or throw error for invalid nodes
function validateNode(node: SafeInternalNode): asserts node is Required<SafeInternalNode> & {
  measured: { width: number; height: number };
  internals: { positionAbsolute: { x: number; y: number } };
} {
  if (
    !node.measured?.width ||
    !node.measured?.height ||
    !node.internals?.positionAbsolute
  ) {
    throw new Error('Invalid node: missing measured dimensions or absolute position');
  }
}

// Calculate intersection point between two nodes
function getNodeIntersection(
  sourceNode: SafeInternalNode,
  targetNode: SafeInternalNode
): { x: number; y: number } {
  validateNode(sourceNode);
  validateNode(targetNode);

  const { width: sourceWidth, height: sourceHeight } = sourceNode.measured;
  const sourcePosition = sourceNode.internals.positionAbsolute;
  const targetPosition = targetNode.internals.positionAbsolute;

  const w = sourceWidth / 2;
  const h = sourceHeight / 2;

  const x2 = sourcePosition.x + w;
  const y2 = sourcePosition.y + h;
  const x1 = targetPosition.x + targetNode.measured.width / 2;
  const y1 = targetPosition.y + targetNode.measured.height / 2;

  const xx1 = (x1 - x2) / (2 * w) - (y1 - y2) / (2 * h);
  const yy1 = (x1 - x2) / (2 * w) + (y1 - y2) / (2 * h);
  const a = 1 / (Math.abs(xx1) + Math.abs(yy1) || 1);
  const xx3 = a * xx1;
  const yy3 = a * yy1;

  return {
    x: w * (xx3 + yy3) + x2,
    y: h * (-xx3 + yy3) + y2,
  };
}

// Determines which side of the node the edge connects to
function getEdgePosition(
  node: SafeInternalNode,
  intersectionPoint: { x: number; y: number }
): Position {
  validateNode(node);

  const nx = Math.round(node.internals.positionAbsolute.x);
  const ny = Math.round(node.internals.positionAbsolute.y);
  const px = Math.round(intersectionPoint.x);
  const py = Math.round(intersectionPoint.y);

  if (px <= nx + 1) return Position.Left;
  if (px >= nx + node.measured.width - 1) return Position.Right;
  if (py <= ny + 1) return Position.Top;
  if (py >= ny + node.measured.height - 1) return Position.Bottom;

  return Position.Top;
}

// Main function to get edge coordinates and attachment positions
export default function getEdgeParams(
  source: SafeInternalNode,
  target: SafeInternalNode
): EdgeParams {
  const sourceIntersectionPoint = getNodeIntersection(source, target);
  const targetIntersectionPoint = getNodeIntersection(target, source);

  const sourcePos = getEdgePosition(source, sourceIntersectionPoint);
  const targetPos = getEdgePosition(target, targetIntersectionPoint);

  return {
    sx: sourceIntersectionPoint.x,
    sy: sourceIntersectionPoint.y,
    tx: targetIntersectionPoint.x,
    ty: targetIntersectionPoint.y,
    sourcePos,
    targetPos,
  };
}

// Generate nodes in circular layout with a center target node
export function createNodesAndEdges(): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const center = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };

  nodes.push({
    id: 'target',
    data: { label: 'Target' },
    position: center,
  });

  for (let i = 0; i < 8; i++) {
    const angle = (i * 360) / 8;
    const radians = (angle * Math.PI) / 180;
    const x = 250 * Math.cos(radians) + center.x;
    const y = 250 * Math.sin(radians) + center.y;

    nodes.push({
      id: `${i}`,
      data: { label: 'Source' },
      position: { x, y },
    });

    edges.push({
      id: `edge-${i}`,
      source: `${i}`,
      target: 'target',
      type: 'floating',
      markerEnd: {
        type: MarkerType.Arrow,
      },
    });
  }

  return { nodes, edges };
}
