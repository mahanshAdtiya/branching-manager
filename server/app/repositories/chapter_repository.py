import json
from typing import Optional, List, Dict
from loguru import logger

class ChapterRepository:
    PREFIX = "chapter:"
    INDEX_KEY = "chapters:index"  

    @staticmethod
    def _key(chapter_id: str) -> str:
        return f"{ChapterRepository.PREFIX}{chapter_id}"

    @staticmethod
    def insert(redis, chapter: dict) -> dict:
        key = ChapterRepository._key(chapter["chapter_id"])
        redis.set(key, json.dumps(chapter))
        redis.sadd(ChapterRepository.INDEX_KEY, chapter["chapter_id"])
        return chapter

    @staticmethod
    def get(redis, chapter_id: str) -> Optional[dict]:
        raw = redis.get(ChapterRepository._key(chapter_id))
        return json.loads(raw) if raw else None

    @staticmethod
    def update(redis, chapter_id: str, updates: dict) -> Optional[dict]:
        key = ChapterRepository._key(chapter_id)
        raw = redis.get(key)
        if not raw:
            return None
        current = json.loads(raw)

        # Never allow chapter_id or story_id to change
        updates.pop("chapter_id", None)
        updates.pop("story_id", None)

        current.update(updates)
        redis.set(key, json.dumps(current))
        return current

    @staticmethod
    def delete(redis, chapter_id: str) -> bool:
        deleted = redis.delete(ChapterRepository._key(chapter_id))
        redis.srem(ChapterRepository.INDEX_KEY, chapter_id)
        return deleted > 0

    @staticmethod
    def list_by_story(redis, story_id: str) -> List[Dict]:
        ids = redis.smembers(ChapterRepository.INDEX_KEY) or []
        results = []
        for cid in ids:
            chapter = ChapterRepository.get(redis, cid)
            if chapter and chapter.get("story_id") == story_id:
                results.append(chapter)
        return results
