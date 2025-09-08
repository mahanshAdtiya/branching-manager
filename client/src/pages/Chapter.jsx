import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { SelectInput } from "@/components";
import CanvasRender from "@/components/Canvas/CanvasRender";

import { useChapterStore } from "../store/useChapterStore";
import { useTimelineStore } from "../store/useTimelineStore";
import { useNodeStore } from "../store/useNodeStore";
import { useStoriesStore } from "../store/useStoryStore";

export default function Chapter() {
  const { story_id, chapter_id } = useParams();
  const navigate = useNavigate();
  const {fetchStoryDetail} = useStoriesStore();
  const {
    loading: chapterLoading,
    chapters,
    selectedChapter,
    fetchChapters,
    setSelectedChapter,
  } = useChapterStore();

  const {
    loading: timelineLoading,
    getTimeline,
    timeline,
    resetTimeline,
  } = useTimelineStore();

  const {reset: resetNodes } = useNodeStore();

  useEffect(() => {
    if (story_id ) {
      fetchStoryDetail(story_id);
    }
  }, [story_id]);

  /** Navigate to a new chapter */
  const handleChapterChange = (newChapterId) => {
    navigate(`/story/${story_id}/chapter/${newChapterId}`);
  };

  /** Fetch chapters for the story */
  useEffect(() => {
    if (story_id && chapters.length === 0) {
      fetchChapters(story_id);
    }
  }, [story_id, chapters.length, fetchChapters]);

  /** Update selected chapter when chapter_id changes */
  useEffect(() => {
    if (chapters.length > 0 && chapter_id) {
      setSelectedChapter(chapter_id);
    }
  }, [chapters, chapter_id, setSelectedChapter]);

  /** Handle chapter change → reset stores & fetch timeline */
  useEffect(() => {
    resetTimeline();
    resetNodes();

    if (selectedChapter?.timeline_id) {
      getTimeline(selectedChapter.timeline_id);
    }
  }, [selectedChapter, getTimeline, resetTimeline, resetNodes]);

  // /** Sync nodes with timeline */
  // useEffect(() => {
  //   if (timeline?.nodes) {
  //     setNodes(timeline.nodes);
  //   } else {
  //     resetNodes();
  //   }
  // }, [timeline, setNodes, resetNodes]);

  const loading = chapterLoading || timelineLoading;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-700 dark:text-gray-300">
          Loading chapter...
        </span>
      </div>
    );
  }

  return (
    <div className="w-full h-screen">
      <Link to="/">
        <div className="absolute top-4 left-4 z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Heart&apos;s Desire Branch Manager
          </h1>
          <SelectInput
            value={chapter_id}
            onChange={handleChapterChange}
            className="mt-1"
            data={chapters}
            labelKey="title"
            valueKey="chapter_id"
          />
        </div>
      </Link>
      <CanvasRender />
    </div>
  );
}
