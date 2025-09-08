import uuid
from typing import Optional, List
from loguru import logger

from app.data.chapter_dto import CreateChapterRequest, UpdateChapterRequest, ChapterResponse
from app.repositories.chapter_repository import ChapterRepository
from app.repositories.story_repository import StoryRepository
from app.services.timeline_service import TimelineService
from app.data.timeline_dto import CreateTimelineRequest


class ChapterService:
    def __init__(self, redis):
        self.redis = redis
        self.timeline_service = TimelineService(redis)

    def create_chapter(self, story_id: str, payload: CreateChapterRequest) -> Optional[ChapterResponse]:
        story = StoryRepository.get_story(self.redis, story_id)
        if not story:
            logger.warning("Story %s not found, cannot create chapter", story_id)
            return None

        chapter_id = str(uuid.uuid4())
        chapter = {
            "chapter_id": chapter_id,
            "story_id": story_id,
            "title": payload.title.strip() if payload.title else "",
            "description": payload.description,
            "transition_img": payload.transition_img,
            "trailer_video_url": payload.trailer_video_url,
            "tags": payload.tags or [],
        }

        ChapterRepository.insert(self.redis, chapter)

        # Link chapter to story
        story.setdefault("chapters", [])
        story["chapters"].append(chapter_id)
        StoryRepository.update_story(self.redis, story_id, story)

        try:
            self.timeline_service.create_timeline(
                chapter_id,
                CreateTimelineRequest(nodes=[]),  
            )
        except Exception as e:
            logger.error(f"Failed to create timeline for chapter {chapter_id}: {e}")

        return ChapterResponse(**chapter)

    def update_chapter(self, chapter_id: str, payload: UpdateChapterRequest) -> Optional[ChapterResponse]:
        chapter = ChapterRepository.get(self.redis, chapter_id)
        if not chapter:
            return None
        updates = payload.model_dump(exclude_unset=True)
        if "title" in updates and updates["title"]:
            updates["title"] = updates["title"].strip()

        updated = ChapterRepository.update(self.redis, chapter_id, updates)
        return ChapterResponse(**updated) if updated else None

    def delete_chapter(self, story_id: str, chapter_id: str) -> bool:
        chapter = ChapterRepository.get(self.redis, chapter_id)
        if not chapter or chapter["story_id"] != story_id:
            return False

        # Step 1: delete timeline (and its graph if any)
        timeline_id = chapter.get("timeline_id")
        if timeline_id:
            try:
                self.timeline_service.delete_timeline(timeline_id)
            except Exception as e:
                logger.error(f"Failed to delete timeline for chapter {chapter_id}: {e}")

        # Step 2: delete chapter itself
        ChapterRepository.delete(self.redis, chapter_id)

        # Step 3: remove from story
        story = StoryRepository.get_story(self.redis, story_id)
        if story and "chapters" in story:
            story["chapters"] = [cid for cid in story["chapters"] if cid != chapter_id]
            StoryRepository.update_story(self.redis, story_id, story)

        return True

    def list_chapters(self, story_id: str) -> List[ChapterResponse]:
        chapters = ChapterRepository.list_by_story(self.redis, story_id)
        return [ChapterResponse(**c) for c in chapters]
