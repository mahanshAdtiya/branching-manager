import json
from typing import Optional, Dict


class TimelineRepository:
    PREFIX = "timeline:"
    INDEX_KEY = "timelines:index"

    @staticmethod
    def _key(timeline_id: str) -> str:
        return f"{TimelineRepository.PREFIX}{timeline_id}"

    @staticmethod
    def insert(redis, timeline: dict) -> dict:
        key = TimelineRepository._key(timeline["timeline_id"])
        redis.set(key, json.dumps(timeline))
        redis.sadd(TimelineRepository.INDEX_KEY, timeline["timeline_id"])
        return timeline

    @staticmethod
    def get(redis, timeline_id: str) -> Optional[Dict]:
        raw = redis.get(TimelineRepository._key(timeline_id))
        return json.loads(raw) if raw else None

    @staticmethod
    def update(redis, timeline_id: str, updates: dict) -> Optional[Dict]:
        key = TimelineRepository._key(timeline_id)
        raw = redis.get(key)
        if not raw:
            return None

        current = json.loads(raw)
        # Never allow timeline_id or chapter_id to change
        updates.pop("timeline_id", None)
        updates.pop("chapter_id", None)

        current.update(updates)
        redis.set(key, json.dumps(current))
        return current

    @staticmethod
    def delete(redis, timeline_id: str) -> bool:
        """
        Delete a timeline from Redis and remove it from the index.
        """
        key = TimelineRepository._key(timeline_id)
        if not redis.exists(key):
            return False
        redis.delete(key)
        redis.srem(TimelineRepository.INDEX_KEY, timeline_id)
        return True
