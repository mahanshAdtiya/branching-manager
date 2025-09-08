import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { toast } from "sonner";
import type { Chapter, ChapterCreateDTO, ChapterUpdateDTO } from "@/types/type";
import { ChapterRequest } from "@/service/request";

interface ChapterState {
  loading: boolean;
  error: string | null;
  chapters: Chapter[];
  selectedChapter: Chapter;
  createChapter: (storyId: string, data: ChapterCreateDTO) => Promise<Chapter | null>;
  fetchChapters: (storyId: string) => Promise<void>;
  updateChapter: (storyId: string, chapterId: string, data: ChapterUpdateDTO) => Promise<Chapter | null>;
  deleteChapter: (storyId: string, chapterId: string) => Promise<void>;
  setSelectedChapter: (chapterId: string) => void;
}

export const useChapterStore = create<ChapterState>()(
  devtools((set, get) => ({
    loading: false,
    error: null,
    chapters: [],
    selectedChapter: null,

    createChapter: async (storyId: string, data: ChapterCreateDTO) => {
      set({ loading: true });
      try {
        const response = await ChapterRequest.createChapter(storyId, data);
        const newChapter: Chapter = response.data;
        set({ loading: false });
        toast.success("Chapter created!");
        return newChapter;
      } catch (err) {
        set({ loading: false });
        toast.error("Failed to create chapter");
        return null;
      }
    },
    updateChapter: async (storyId: string, chapterId: string, data: ChapterUpdateDTO) => {
      set({ loading: true });
      try {
        const response = await ChapterRequest.updateChapter(storyId, chapterId, data);
        const updatedChapter: Chapter = response.data;
        set({ loading: false });
        toast.success("Chapter updated!");
        return updatedChapter;
      } catch (err) {
        set({ loading: false });
        toast.error("Failed to update chapter");
        return null;
      }
    },

    deleteChapter: async (storyId: string, chapterId: string) => {
      set({ loading: true });
      try {
        await ChapterRequest.deleteChapter(storyId, chapterId);
        set({ loading: false });
        toast.success("Chapter deleted!");
      } catch (err) {
        set({ loading: false });
        toast.error("Failed to delete chapter");
      }
    },

    fetchChapters: async (storyId: string) => {
      set({ loading: true, error: null });
      try {
        const response = await ChapterRequest.getChapters(storyId);
        const chapters = response.data;
        set({ chapters, loading: false });
      } catch (err) {
        console.error("Failed to load chapters:", err);
        set({
          chapters: [],
          loading: false,
          error: (err as Error).message || "Failed to fetch chapters",
        });
      }
    },

    setSelectedChapter: (chapterId: string) => {
      const { chapters } = get();
      const selected = chapters.find((c) => c.chapter_id === chapterId);
      set({ selectedChapter: selected });

    },
  }))
);
