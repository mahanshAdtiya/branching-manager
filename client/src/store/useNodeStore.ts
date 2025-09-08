import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { toast } from "sonner";
import type { VideoNode, TimedChoicesNode, WithoutChoiceNode, UntimedChoicesNode, ExplorativeChoicesNode} from "@/types/type";
import { NODE_TYPES } from "@/data/constants";

interface NodeState {
  nodes: Record<string, VideoNode>;
  addNode: (node: VideoNode) => void;
  updateNode: (id: string, updates: Partial<VideoNode>) => void;
  deleteNode: (id: string) => void;
  setNodes: (nodes: Record<string, VideoNode>) => void;
  reset: () => void;
}

export const useNodeStore = create<NodeState>()(
  devtools(
    immer<NodeState>((set) => ({
      nodes: {},
      setNodes: (nodes) => {
        set((state) => {
          state.nodes = nodes;
        });
      },
      addNode: (node) =>
        set((state) => {
          state.nodes[node.id] = node;
          toast.success("Node added!");
        }),

        updateNode: (id, updates) =>
          set((state) => {
            const existing = state.nodes[id];
            if (existing) {
              state.nodes[id] = { ...existing, ...updates } as VideoNode;
            } 
          }),
        

      deleteNode: (id) =>
        set((state) => {
          const targetNode = state.nodes[id];
          if (!targetNode) return;

          // Remove the node
          delete state.nodes[id];

          // Cleanup references in other nodes
          Object.values(state.nodes).forEach((node) => {
            const n = node as VideoNode; // <- cast here
            n.incoming_nodes = n.incoming_nodes?.filter(
              (incomingId) => incomingId !== id
            );

            switch (n.type) {
              case NODE_TYPES.WITHOUT:
                if ((n as WithoutChoiceNode).defaultChoice?.targetId === id) {
                  (n as WithoutChoiceNode).defaultChoice = {
                    targetId: "",
                    targetNodeText: "",
                    transition_img: "",
                  };
                }
                break;

              case NODE_TYPES.TIMED:
                const timed = n as TimedChoicesNode;
                timed.choices = timed.choices?.filter(
                  (c) => c.targetId !== id
                ) ?? [];
                if (timed.defaultChoice?.targetId === id) {
                  timed.defaultChoice = {
                    targetId: "",
                    targetNodeText: "",
                    transition_img: "",
                  };
                }
                break;

              case NODE_TYPES.UNTIMED:
                const untimed = n as UntimedChoicesNode;
                untimed.choices = untimed.choices?.filter(
                  (c) => c.targetId !== id
                ) ?? [];
                break;

              case NODE_TYPES.EXPLORATIVE:
                const explorative = n as ExplorativeChoicesNode;
                explorative.choices = explorative.choices?.filter(
                  (c) => c.targetId !== id
                ) ?? [];
                break;
            }
          });

          toast.success("Node deleted!");
        }),

      reset: () =>
        set((state) => {
          state.nodes = {};
        }),
    }))
  )
);
