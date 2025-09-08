import { useStoriesStore } from "@/store/useStoryStore";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, CornerDownLeft, Loader2 } from "lucide-react";
import { Player } from '@lottiefiles/react-lottie-player';
import type { Chapter, LoveInterest} from "@/types/type";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {StoryEntityManager} from "@/components";
import { CreateChapterModal, CreateLoveInterestModal} from "@/components/mod";
import NoDataAnimation from "@/components/NoDataAnimation";
import { useLoveInterestStore } from "@/store/useLoveInterestStore";
import { useChapterStore } from "@/store/useChapterStore";

export default function StoryPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { stories, loading, selectedStory, fetchStoryDetail, setSelectedStory} = useStoriesStore();
  const {deleteLoveInterest} = useLoveInterestStore();
  const {deleteChapter} = useChapterStore();
  const [loveInterestModal, setLoveInterestModal] = useState<{ open: boolean; data?: LoveInterest }>({ open: false });
  const [chapterModal, setChapterModal] = useState<{ open: boolean; data?: Chapter }>({ open: false });

  useEffect(() => {
    if (id ) {
      fetchStoryDetail(id);
    }
  }, [id]);

  const handleSelectStory = (storyId: string) => {
    navigate(`/story/${storyId}`);
  };

  const handleDeleteLoveInterest = async (li: LoveInterest) => {
    if (!selectedStory) return;
    setSelectedStory({
      ...selectedStory,
      love_interests: selectedStory.love_interests?.filter(
        (sli) => sli.love_interest_id !== li.love_interest_id
      ),
    });
    await deleteLoveInterest(selectedStory.story_id, li.love_interest_id);
  };

  const handleDeleteChapter = async (ch: Chapter) => {
    if (!selectedStory) return;
    setSelectedStory({
      ...selectedStory,
      chapters: selectedStory.chapters?.filter(
        (sch) => sch.chapter_id !== ch.chapter_id
      ),
    });
    await deleteChapter(selectedStory.story_id, ch.chapter_id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4 text-gray-500 min-h-screen">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span>Loading ...</span>
      </div>
    );
  }

  return (
  <div className="min-h-screen flex gap-4 bg-background p-6">
    <Card className="w-80 flex flex-col shrink-0 sticky top-6 h-[calc(100vh-3rem)]">
      <CardHeader>
        <CardTitle className="text-lg font-extrabold mb-4">Select Story</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col overflow-hidden">
        <ScrollArea className="flex-1 pr-2">
          <div className="space-y-2">
            {stories.map((story) => (
              <div
                key={story.story_id}
                className={`flex items-center gap-2 p-3 rounded-md cursor-pointer transition ${
                  selectedStory?.story_id === story.story_id
                    ? "bg-rose-100 dark:bg-rose-900 border border-rose-400"
                    : "hover:bg-muted"
                }`}
                onClick={() => handleSelectStory(story.story_id)}
              >
                <BookOpen className="w-4 h-4 text-rose-500 shrink-0" />
                <span className="truncate text-sm">{story.title}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
        <Player autoplay loop src="/animations/select.json" style={{ height: '200px', width: '200px' }} />
        <Button
          onClick={() => navigate('/')}
          className="flex items-center gap-2"
        >
          <CornerDownLeft className="w-4 h-4" />
          Landing Page
        </Button>
      </CardContent>
    </Card>

    <div className="flex-1 flex flex-col gap-4">
      <StoryEntityManager<Chapter>
        title="Story Chapters"
        items={selectedStory?.chapters || []}
        getKey={(ch) => ch.chapter_id}
        renderItem={(ch) => (
          <div>
            <div className="font-bold">{ch.title}</div>
            <div className="text-sm text-gray-400">{ch.description}</div>
            <div className="flex flex-wrap gap-2 mt-2">
              {ch.tags?.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
        onAdd={() => setChapterModal({ open: true })}
        onEdit={(ch) => setChapterModal({ open: true, data: ch })}
        onDelete={(ch) =>handleDeleteChapter(ch)}
        extraActions={(ch) => (
          <Button
            size="sm"
            variant="outline"
            className="cursor-pointer"
            onClick={() =>
              navigate(`/story/${selectedStory?.story_id}/chapter/${ch.chapter_id}`)
            }            
          >
            Timeline
          </Button>
        )}
        emptyState={
          <div className="flex flex-col items-center">
            <NoDataAnimation
              title=""
              subtitle=""
              animationData="/animations/no-data.json"
            />
            <p className="text-gray-500 mt-4">No chapters yet. Create one!</p>
          </div>
        }
      />

      <StoryEntityManager<LoveInterest>
        title="Story Love Interests"
        items={selectedStory?.love_interests || []}
        getKey={(li) => li.love_interest_id}
        renderItem={(li) => (
          <div>
            <div className="font-bold">{li.name}</div>
            <div className="text-sm text-gray-400">{li.about_me}</div>
            <div className="flex flex-wrap gap-2 mt-2">
              {li.interests?.map((interest) => (
                <Badge
                  key={interest}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {interest}
                </Badge>
              ))}
            </div>
          </div>
        )}
        onAdd={() => setLoveInterestModal({ open: true })}
        onEdit={(li) => setLoveInterestModal({ open: true, data: li })}
        onDelete={(li) => handleDeleteLoveInterest(li)}
        emptyState={
          <div className="flex flex-col items-center">
            <NoDataAnimation
              title=""
              subtitle=""
              animationData="/animations/no-data.json"
            />
            <p className="text-gray-500 mt-4">
              No love interests yet. Create one!
            </p>
          </div>
        }
      />
    </div>
    {loveInterestModal.open && (
      <CreateLoveInterestModal 
        isOpen={loveInterestModal.open} 
        onClose={() => setLoveInterestModal({ open: false })} 
        initialData={loveInterestModal.data} 
      />
    )}
    {chapterModal.open && (
      <CreateChapterModal 
        isOpen={chapterModal.open} 
        onClose={() => setChapterModal({ open: false })} 
        initialData={chapterModal.data} 
      />
    )}
  </div>

  );
}