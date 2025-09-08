import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { StoryRequest } from '@/service/request';
import type {Story, StoryDetail} from '@/types/type';
import { toast } from 'sonner';


interface StoriesState {
  stories: Story[];
  selectedStory : StoryDetail;
  loading: boolean;
  error: string | null;
  fetchStories: () => Promise<void>;
  createStory: (data: {title: string; description: string}) => Promise<void>;
  updateStory : (storyId: string, data: { story_id: string, title: string; description: string;}) => Promise<void>;
  deleteStory :(storyId: string) => Promise<void>;
  setSelectedStory : (story: StoryDetail) => void;
  fetchStoryDetail : (storyId: string) => Promise<void>;

}

export const useStoriesStore = create<StoriesState>()(
  devtools((set, get) => ({
    stories: [],
    selectedStory: null,
    loading: false,
    error: null,

    setSelectedStory : (story: StoryDetail) => {
      set({selectedStory: story});
    },

    fetchStories: async () => {
      set({ loading: true, error: null });
      try {
        const response = await StoryRequest.getAll();
        const stories = response.data; 
        set({ stories, loading: false });
      } catch (err) {
        console.error('Failed to load stories:', err);
        set({ error: 'Failed to load stories', loading: false });
      }
    },

    createStory: async (data) => {
      set({ loading: true, error: null });
      try {
        const response = await StoryRequest.createStory(data);
        const newStory = response.data;

        set({ stories: [...get().stories, newStory], loading: false });
        toast.success('Story created successfully!');
      } catch (err) {
        console.error('Failed to create story:', err);
        set({ error: 'Failed to create story', loading: false });
        toast.error('Failed to create story');
      }
    },

    updateStory : async(storyId: string, data: { story_id: string, title: string; description: string}) => {
      set({loading: true, error: null});
      try {
        const response = await StoryRequest.updateStory(storyId, data);
        const updatedStory = response.data;
        set({stories: get().stories.map(s => s.story_id === updatedStory.story_id ? updatedStory : s), loading: false});
        toast.success('Story updated successfully!');
      } catch (err) {
        console.error('Failed to update story:', err);
        set({error: 'Failed to update story', loading: false});
        toast.error('Failed to update story');
      }
    },

    deleteStory : async(storyId: string) => {
      set({loading: true, error: null});
      try {
        await StoryRequest.deleteStory(storyId);
        set({stories: get().stories.filter(s => s.story_id !== storyId), loading: false});
        toast.success('Story deleted successfully!');
      } catch (err) {
        console.error('Failed to delete story:', err);
        set({error: 'Failed to delete story', loading: false});
        toast.error('Failed to delete story');
      }
    },

    fetchStoryDetail: async (storyId: string) => {
      set({ loading: true, error: null });
      try {
        const response = await StoryRequest.getStoryById(storyId);
        const storyDetail = response.data;
        set({ selectedStory: storyDetail, loading: false });
      } catch (err) {
        console.error('Failed to load story detail:', err);
        set({ error: 'Failed to load story detail', loading: false });
      }
    }
  }))
);