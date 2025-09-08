import uuid
from typing import Optional, List
from app.data.love_interest_dto import CreateLoveInterestRequest, UpdateLoveInterestRequest, LoveInterestResponse
from app.repositories.love_interest_repository import LoveInterestRepository
from app.repositories.story_repository import StoryRepository

class LoveInterestService:
    def __init__(self, redis):
        self.redis = redis

    def create_love_interest(self, story_id: str, payload: CreateLoveInterestRequest) -> LoveInterestResponse:
        story = StoryRepository.get_story(self.redis, story_id)
        if not story:
            raise ValueError(f"Story {story_id} does not exist")

        li_id = str(uuid.uuid4())
        li = {
            "love_interest_id": li_id,
            "story_id": story_id,
            "name": payload.name.strip() if payload.name else "",
            "profile_img": payload.profile_img,
            "unlock_node": payload.unlock_node,
            "about_me": payload.about_me,
            "interests": payload.interests or [],
        }

        LoveInterestRepository.insert(self.redis, li)

        # update story with reference
        story.setdefault("love_interests", [])
        story["love_interests"].append(li_id)
        StoryRepository.update_story(self.redis, story_id, story)

        return LoveInterestResponse(**li)

    def update_love_interest(self, story_id: str, lid: str, payload: UpdateLoveInterestRequest) -> Optional[LoveInterestResponse]:
        li = LoveInterestRepository.get(self.redis, lid)
        if not li or li["story_id"] != story_id:
            return None
        updates = payload.model_dump(exclude_unset=True)
        # strip name if provided
        if "name" in updates and updates["name"] is not None:
            updates["name"] = updates["name"].strip()

        updated = LoveInterestRepository.update(self.redis, lid, updates)
        return LoveInterestResponse(**updated) if updated else None

    def delete_love_interest(self, story_id: str, lid: str) -> bool:
        li = LoveInterestRepository.get(self.redis, lid)
        if not li or li["story_id"] != story_id:
            return False

        LoveInterestRepository.delete(self.redis, lid)

        # remove reference from story
        story = StoryRepository.get_story(self.redis, story_id)
        if story and "love_interests" in story:
            story["love_interests"] = [x for x in story["love_interests"] if x != lid]
            StoryRepository.update_story(self.redis, story_id, story)

        return True

    def list_love_interests(self, story_id: str) -> List[LoveInterestResponse]:
        lis = LoveInterestRepository.list_by_story(self.redis, story_id)
        return [LoveInterestResponse(**li) for li in lis]
