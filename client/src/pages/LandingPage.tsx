import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStoriesStore } from "@/store/useStoryStore";
import NoDataAnimation from "@/components/NoDataAnimation";
import { CreateStoryModal } from "@/components/mod";
import { BookOpen, Loader2 } from "lucide-react";
import {LandingEntityManager} from "@/components";
import type { Story } from "@/types/type";

export default function LandingPage() {
  const navigate = useNavigate();
  const { stories, loading, deleteStory } = useStoriesStore();
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);

  const handleStart = (story: Story) => {
    navigate(`/story/${story.story_id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4 text-gray-500 min-h-screen ">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span>Loading...</span>
      </div>
    );
  }
  return (
    <div className="min-h-screen min-w-screen bg-[#171717] p-6 flex flex-col items-center justify-center px-4 py-8">
      <h1 className="text-5xl md:text-6xl font-extrabold text-rose-600 dark:text-rose-400 mb-8">
        Heart's Desire Branching Manager
      </h1>

      <div className="w-full max-w-5xl flex flex-col gap-8">
        <LandingEntityManager
          title="Available Stories"
          items={stories}
          onAdd={() => setIsStoryModalOpen(true)}
          onDelete={(li) => deleteStory(li.story_id)} 
          renderItem={(story: Story) => (
            <div className="bg-[#171717]" onClick={() => handleStart(story)}>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-5 h-5 text-rose-500" />
                <h3 className="font-semibold text-lg">{story.title}</h3>
              </div>
              <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3">
                {story.description}
              </p>
            </div>
          )}
          emptyState={
            <div className="flex flex-col items-center">
              <NoDataAnimation
                title=""
                subtitle=""
                animationData="/animations/no-data.json"
              />
              <p className="text-gray-500 mt-4">No stories yet. Create one!</p>
            </div>
          }
        />
      </div>

      <CreateStoryModal
        isOpen={isStoryModalOpen}
        onClose={() => setIsStoryModalOpen(false)}
      /> 
    </div>
  );
}