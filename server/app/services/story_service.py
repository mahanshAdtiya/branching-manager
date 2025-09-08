from typing import List, Optional, Dict, Any
from uuid import uuid4

from app.data.story_dto import CreateStoryRequest, UpdateStoryRequest, StoryResponse
from app.repositories.story_repository import StoryRepository
from app.repositories.chapter_repository import ChapterRepository
from app.repositories.love_interest_repository import LoveInterestRepository
from app.services.chapter_service import ChapterService
from app.services.love_interest_service import LoveInterestService
class StoryService:
    def __init__(self, redis):
        self.redis = redis
        self.chapter_service = ChapterService(redis)
        self.love_interest_service = LoveInterestService(redis)

    def create_story(self, payload: CreateStoryRequest) -> StoryResponse:
        title = (payload.title or "").strip()
        description = (payload.description or "").strip()

        story_id = str(uuid4())
        story = {
            "story_id": story_id,
            "title": title,
            "description": description,
            "chapters": [],
            "love_interests": [],
        }
        StoryRepository.insert(self.redis, story)
        return StoryResponse(**story)

    def list_stories(self) -> List[StoryResponse]:
        stories = StoryRepository.list_stories(self.redis)
        return [StoryResponse(**s) for s in stories]

    def get_story(self, story_id: str) -> Optional[StoryResponse]:
        if not story_id:
            raise ValueError("story_id is required")
        s = StoryRepository.get_story(self.redis, story_id)
        return StoryResponse(**s) if s else None

    def get_story_detail(self, story_id: str) -> Optional[Dict[str, Any]]:
        """
        Fetch a story along with expanded chapters and love interests.
        """
        story = StoryRepository.get_story(self.redis, story_id)
        if not story:
            return None

        # --- Expand chapters ---
        chapters = ChapterRepository.list_by_story(self.redis, story_id)
        story["chapters"] = chapters
        # --- Expand love interests ---
        love_interests = LoveInterestRepository.list_by_story(self.redis, story_id)
        story["love_interests"] = love_interests

        return story

    def update_story(self, story_id: str, payload: UpdateStoryRequest) -> Optional[StoryResponse]:
        if not story_id:
            raise ValueError("story_id is required")
        
        updates = payload.model_dump(exclude_unset=True)
        if "title" in updates and updates["title"] is not None:
            updates["title"] = updates["title"].strip()
        if "description" in updates and updates["description"] is not None:
            updates["description"] = updates["description"].strip()

        updated = StoryRepository.update_story(self.redis, story_id, updates)
        return StoryResponse(**updated) if updated else None

    def delete_story(self, story_id: str) -> bool:
        if not story_id:
            raise ValueError("story_id is required")

        story = StoryRepository.get_story(self.redis, story_id)
        if not story:
            logger.warning(f"Story {story_id} not found for deletion")
            return False

        # Delete all chapters belonging to this story
        chapter_ids = story.get("chapters", [])
        for chapter_id in chapter_ids:
            try:
                self.chapter_service.delete_chapter(story_id, chapter_id)
            except Exception as e:
                logger.error(f"Failed to delete chapter {chapter_id} for story {story_id}: {e}")

        # Delete all love interests belonging to this story
        love_interest_ids = story.get("love_interests", [])
        for li_id in love_interest_ids:
            try:
                self.love_interest_service.delete_love_interest(story_id, li_id)
            except Exception as e:
                logger.error(f"Failed to delete love interest {li_id} for story {story_id}: {e}")

        # Finally, delete the story itself
        return StoryRepository.delete_story(self.redis, story_id)
