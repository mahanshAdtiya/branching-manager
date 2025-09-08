import { MarkerType, type Node, type Edge } from "@xyflow/react";
import type { VideoNode } from "@/types/type";
import { NODE_TYPES } from "@/data/constants";

type PositionedNode = Node<VideoNode & Record<string, unknown>>;

const getId = () => `dndnode_${crypto.randomUUID()}`;

export function getBFSLayout(nodeMap?: Record<string, VideoNode> | null): {
  nodes: PositionedNode[];
  edges: Edge[];
} {
  if (!nodeMap) return { nodes: [], edges: [] };

  const videoNodes = Object.values(nodeMap);

  // --- build adjacency + incoming ---
  const adjacencyMap: Record<string, string[]> = {};
  const incomingMap: Record<string, Set<string>> = {};

  videoNodes.forEach((node) => {
    adjacencyMap[node.id] = [];
    incomingMap[node.id] = new Set(node.incoming_nodes ?? []);

    let targets: string[] = [];

    switch (node.type) {
      case NODE_TYPES.TIMED:
      case NODE_TYPES.UNTIMED:
      case NODE_TYPES.EXPLORATIVE:
        targets = [
          ...(node.choices?.map((c) => c.targetId).filter(Boolean) as string[]),
          ...(node.type === NODE_TYPES.TIMED && node.defaultChoice?.targetId
            ? [node.defaultChoice.targetId]
            : []),
        ];
        break;

      case NODE_TYPES.WITHOUT:
        targets = node.defaultChoice?.targetId
          ? [node.defaultChoice.targetId]
          : [];
        break;
    }

    for (const target of targets) {
      adjacencyMap[node.id].push(target);
      if (!incomingMap[target]) incomingMap[target] = new Set();
      incomingMap[target].add(node.id);
    }
  });

  // --- BFS traversal ---
  const visited = new Set<string>();
  const levelMap: Record<string, number> = {};

  // roots = nodes with zero incoming
  const rootNodes = videoNodes.filter(
    (node) => (node.incoming_nodes ?? []).length === 0
  );

  const startNodes =
    videoNodes.length > 0
      ? rootNodes.length > 0
        ? rootNodes.map((n) => n.id)
        : [videoNodes[0].id]
      : [];

  const queue: { id: string; level: number }[] = startNodes.map((id) => ({
    id,
    level: 0,
  }));

  while (queue.length > 0) {
    const { id, level } = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    levelMap[id] = level;

    for (const targetId of adjacencyMap[id] || []) {
      if (!visited.has(targetId)) {
        queue.push({ id: targetId, level: level + 1 });
      }
    }
  }

  // --- handle disconnected graphs ---
  for (const node of videoNodes) {
    if (!visited.has(node.id)) {
      queue.push({ id: node.id, level: 0 });
      while (queue.length > 0) {
        const { id, level } = queue.shift()!;
        if (visited.has(id)) continue;
        visited.add(id);
        levelMap[id] = level;

        for (const targetId of adjacencyMap[id] || []) {
          if (!visited.has(targetId)) {
            queue.push({ id: targetId, level: level + 1 });
          }
        }
      }
    }
  }

  // --- positioning ---
  const nodesPerLevel: Record<number, number> = {};
  const currentIndexPerLevel: Record<number, number> = {};
  Object.values(levelMap).forEach((lvl) => {
    nodesPerLevel[lvl] = (nodesPerLevel[lvl] || 0) + 1;
  });

  const positionedNodes: PositionedNode[] = [];

  Object.entries(levelMap).forEach(([id, level]) => {
    const node = nodeMap[id];
    if (!node) return;

    const indexInLevel = currentIndexPerLevel[level] || 0;
    currentIndexPerLevel[level] = indexInLevel + 1;

    const x = level * 700;
    const y = indexInLevel * 400;

    positionedNodes.push({
      id: node.id ?? getId(),
      type: "custom",
      position: { x, y },
      data: {
        ...node,
        incoming_nodes: Array.from(incomingMap[node.id] ?? []),
      },
    });
  });

  // --- build edges with styling ---
  const edges: Edge[] = [];
  const existingEdges = new Set<string>();

  videoNodes.forEach((node) => {
    const sourceId = node.id;

    // choice edges
    if (
      node.type === NODE_TYPES.TIMED ||
      node.type === NODE_TYPES.UNTIMED ||
      node.type === NODE_TYPES.EXPLORATIVE
    ) {
      node.choices?.forEach((choice, index) => {
        const targetId = choice.targetId;
        if (!targetId) return;

        const edgeKey = `${sourceId}->${targetId}`;
        const reverseKey = `${targetId}->${sourceId}`;
        const isBidirectional = existingEdges.has(reverseKey);

        existingEdges.add(edgeKey);

        edges.push({
          id: `${sourceId}-choice-${index}`,
          source: sourceId,
          target: targetId,
          label: choice.text,
          type: "floating",
          animated: true,
          data: {
            showButton: true,
            edgeType: "choice",
            curved: isBidirectional ? "left" : "right",
          },
          style: {
            stroke: "#3B82F6",
            strokeDasharray: "5 5",
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: "#3B82F6",
          },
        });
      });
    }

    // default choice edges
    if (
      (node.type === NODE_TYPES.TIMED || node.type === NODE_TYPES.WITHOUT) &&
      node.defaultChoice?.targetId
    ) {
      const defaultTargetId = node.defaultChoice.targetId;
      const alreadyLinked =
        node.type === NODE_TYPES.TIMED
          ? node.choices?.some((c) => c.targetId === defaultTargetId)
          : false;

      if (!alreadyLinked) {
        const edgeKey = `${sourceId}->${defaultTargetId}`;
        const reverseKey = `${defaultTargetId}->${sourceId}`;
        const isBidirectional = existingEdges.has(reverseKey);

        existingEdges.add(edgeKey);

        edges.push({
          id: `${sourceId}-default`,
          source: sourceId,
          target: defaultTargetId,
          label: "default choice",
          type: "floating",
          animated: true,
          data: {
            showButton: true,
            edgeType: "default",
            curved: isBidirectional ? "left" : "right",
          },
          style: {
            stroke: "#9CA3AF",
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: "#9CA3AF",
          },
        });
      }
    }
  });
  return { nodes: positionedNodes, edges };
}
