import json
from typing import Optional, List

class StoryRepository:
    PREFIX = "story:"
    INDEX_KEY = "stories:index"

    @staticmethod
    def _key(story_id: str) -> str:
        return f"{StoryRepository.PREFIX}{story_id}"

    @staticmethod
    def insert(redis, story: dict) -> dict:
        key = StoryRepository._key(story["story_id"])
        redis.set(key, json.dumps(story))
        redis.sadd(StoryRepository.INDEX_KEY, story["story_id"])
        return story

    @staticmethod
    def get_story(redis, story_id: str) -> Optional[dict]:
        raw = redis.get(StoryRepository._key(story_id))
        return json.loads(raw) if raw else None

    @staticmethod
    def list_stories(redis) -> List[dict]:
        ids = redis.smembers(StoryRepository.INDEX_KEY) or []
        stories = []
        for sid in ids:
            raw = redis.get(StoryRepository._key(sid))
            if raw:
                stories.append(json.loads(raw))
        return stories

    @staticmethod
    def update_story(redis, story_id: str, updates: dict) -> Optional[dict]:
        key = StoryRepository._key(story_id)
        raw = redis.get(key)
        if not raw:
            return None

        current = json.loads(raw)
        # Never allow story_id to be changed
        updates.pop("story_id", None)

        current.update(updates)
        redis.set(key, json.dumps(current))
        # ensure index has the id (defensive)
        redis.sadd(StoryRepository.INDEX_KEY, story_id)
        return current

    @staticmethod
    def delete_story(redis, story_id: str) -> bool:
        deleted = redis.delete(StoryRepository._key(story_id))
        redis.srem(StoryRepository.INDEX_KEY, story_id)
        return deleted > 0
