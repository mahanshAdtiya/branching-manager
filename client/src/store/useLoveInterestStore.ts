import {create} from "zustand";
import{devtools} from "zustand/middleware";
import {toast} from "sonner";
import type { LoveInterest } from "@/types/type";
import { LoveInterestRequest } from "@/service/request";

interface LoveInterestState{
  loading: boolean;
  error : string | null;
  loveInterests: LoveInterest[];
  createLoveInterest: (storyId: string, data: Omit<LoveInterest, "love_interest_id">) => Promise<LoveInterest>;
  updateLoveInterest: (storyId: string, loveInterestId: string, data: LoveInterest) => Promise<LoveInterest>;
  deleteLoveInterest: (storyId: string, loveInterestId: string) => Promise<void>;
}

export const useLoveInterestStore = create<LoveInterestState>()(
  devtools((set) =>({
    loading: false,
    error : null,
    loveInterests: [],
    createLoveInterest: async (storyId: string, data) => {
      set({ loading: true });
      try {
        const response = await LoveInterestRequest.createLoveInterest(storyId, data);
        const newLoveInterest: LoveInterest = response.data;
        set({ loading: false });
        toast.success("Love interest created!");
        return newLoveInterest; 
      } catch (err) {
        set({ loading: false });
        toast.error("Failed to create love interest");
        return null; 
      }
    },
    updateLoveInterest: async (storyId: string, loveInterestId: string, data: LoveInterest) => {
      set({ loading: true });
      try {
        const response = await LoveInterestRequest.updateLoveInterest(storyId, loveInterestId, data);
        const updatedLoveInterest: LoveInterest = response.data;
          set({ loading: false });
          toast.success("Love interest updated!");
          return updatedLoveInterest; 
        } catch (err) {
          set({ loading: false });
          toast.error("Failed to update love interest");
          return null; 
        }
    },
    deleteLoveInterest: async (storyId: string, loveInterestId: string) => {
      set({ loading: true });
      try {
        await LoveInterestRequest.deleteLoveInterest(storyId, loveInterestId);
        set({ loading: false });
          toast.success("Love interest deleted!");
        } catch (err) {
          set({ loading: false });
          toast.error("Failed to delete love interest");
        }
    },
  }))
)