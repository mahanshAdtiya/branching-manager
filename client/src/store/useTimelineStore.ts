import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { toast } from "sonner";
import type { Timeline } from "@/types/type";
import { TimelineRequest } from "@/service/request";
import type { ReactFlowInstance, ReactFlowJsonObject } from "@xyflow/react";
import { useNodeStore } from "@/store/useNodeStore";


interface TimelineState {
  loading: boolean;
  error: string | null;
  timeline: Timeline | null;
  rfInstance: ReactFlowInstance | null;

  getTimeline: (timelineId: string) => Promise<void>;
  setRfInstance: (instance: ReactFlowInstance | null) => void;
  updateTimeline: (
    timelineId: string,
    nodes: Timeline["nodes"],
    graph: ReactFlowJsonObject | null
  ) => Promise<void>;
  resetTimeline: () => void;
}

export const useTimelineStore = create<TimelineState>()(
  devtools((set) => ({
    loading: false,
    error: null,
    timeline: null,
    rfInstance: null,

    getTimeline: async (timelineId) => {
      set({ loading: true });
      try {
        const response = await TimelineRequest.getTimeline(timelineId);
        const timeline: Timeline = response.data;
    
        useNodeStore.getState().setNodes(timeline.nodes);
    
        const rfInstance = timeline.graph
          ? ({ toObject: () => timeline.graph } as any)
          : null;
    
        set({ timeline, rfInstance, loading: false });
      } catch (err) {
        set({ loading: false, error: err as string });
        toast.error("Failed to fetch timeline");
      }
    },
    setRfInstance: (instance: ReactFlowInstance | null) =>
      set({ rfInstance: instance }),

    
    updateTimeline: async (timelineId, nodes, graph) => {
      set({ loading: true });
      try {
        const response  = await TimelineRequest.updateTimeline(timelineId, { nodes, graph });
        const timeline: Timeline = response.data;
        const rfInstance = timeline.graph
          ? ({ toObject: () => timeline.graph } as any)
          : null;

        set({ timeline, rfInstance, loading: false });

        toast.success("Timeline updated!");
      } catch (err) {
        toast.error("Failed to update timeline");
      } finally {
        set({ loading: false });
      }
    },

    resetTimeline: () => set({ timeline: null, rfInstance: null }),
  }))
);
