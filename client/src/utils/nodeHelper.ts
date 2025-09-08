import { NODE_TYPES } from '@/data/constants';
import type { 
  ExplorativeChoicesNode, 
  TimedChoicesNode, 
  UntimedChoicesNode, 
  VideoNode, 
  WithoutChoiceNode, 
  Choice
} from '@/types/type';

export interface TimelineValidationError {
  nodeId?: string; // undefined if global error
  code: "MISSING_START" | "MULTIPLE_STARTS" | "START_HAS_INCOMING" | "END_HAS_OUTGOING";
  message: string;
}

export function hasChoices(
  node?: VideoNode
): node is TimedChoicesNode | UntimedChoicesNode | ExplorativeChoicesNode {
  return !!node && (
    node.type === NODE_TYPES.TIMED ||
    node.type === NODE_TYPES.UNTIMED ||
    node.type === NODE_TYPES.EXPLORATIVE
  );
}

export function hasDefaultChoice(
  node?: VideoNode
): node is WithoutChoiceNode | TimedChoicesNode {
  return !!node && (
    node.type === NODE_TYPES.WITHOUT ||
    node.type === NODE_TYPES.TIMED || node.type === NODE_TYPES.EXPLORATIVE
  );
}

function getOutgoingTargets(node: VideoNode): string[] {
  const targets: string[] = [];

  if (hasDefaultChoice(node) && node.defaultChoice?.targetId) {
    targets.push(node.defaultChoice.targetId);
  }

  if (hasChoices(node) && Array.isArray(node.choices)) {
    for (const choice of node.choices as Choice[]) {
      if (choice.targetId) targets.push(choice.targetId);
    }
  }

  return targets;
}

export function canBeStartNode(nodeId: string, nodes: Record<string, VideoNode>): TimelineValidationError[] {
    const errors: TimelineValidationError[] = [];
    const node = nodes[nodeId];
  
    if (!node) return errors;
  
    // Ensure no other start node exists
    for (const [id, n] of Object.entries(nodes)) {
      if (id !== nodeId && n.isStart) {
        errors.push({
          code: "MULTIPLE_STARTS",
          message: `Timeline already has a start node (${id}).`,
        });
        break;
      }
    }
  
    // Start node should not have incoming edges
    if (node.incoming_nodes.length > 0) {
      errors.push({
        nodeId,
        code: "START_HAS_INCOMING",
        message: `Start node (${nodeId}) cannot have incoming edges.`,
      });
    }
  
    return errors;
}
  
export function canBeEndNode(nodeId: string, nodes: Record<string, VideoNode>): TimelineValidationError[] {
    const errors: TimelineValidationError[] = [];
    const node = nodes[nodeId];
    if (!node) return errors;
  
    const outgoing = getOutgoingTargets(node);
    if (outgoing.length > 0) {
      errors.push({
        nodeId,
        code: "END_HAS_OUTGOING",
        message: `End node (${nodeId}) cannot have outgoing edges.`,
      });
    }
  
    return errors;
}
  
export function validateTimeline(nodes: Record<string, VideoNode>): TimelineValidationError[] {
  const errors: TimelineValidationError[] = [];

  const startNodeIds = Object.keys(nodes).filter(id => nodes[id].isStart);
  const endNodeIds = Object.keys(nodes).filter(id => nodes[id].isEnd);

  // --- Start Node Validation ---
  if (startNodeIds.length === 0) {
    errors.push({
      code: "MISSING_START",
      message: "Timeline must have a start node.",
    });
  } else if (startNodeIds.length > 1) {
    errors.push({
      code: "MULTIPLE_STARTS",
      message: "Timeline can only have one start node.",
    });
  }

  // validate the single start node (if one exists)
  if (startNodeIds.length === 1) {
    errors.push(...canBeStartNode(startNodeIds[0], nodes));
  }

  // --- End Node Validation ---
  for (const endNodeId of endNodeIds) {
    errors.push(...canBeEndNode(endNodeId, nodes));
  }

  return errors;
}
  