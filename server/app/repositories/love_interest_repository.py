import json
from typing import Optional, Dict, List

class LoveInterestRepository:
    PREFIX = "love_interest:"
    INDEX_KEY = "love_interests:index" 

    @staticmethod
    def _key(lid: str) -> str:
        return f"{LoveInterestRepository.PREFIX}{lid}"

    @staticmethod
    def insert(redis, li: dict) -> dict:
        key = LoveInterestRepository._key(li["love_interest_id"])
        redis.set(key, json.dumps(li))
        redis.sadd(LoveInterestRepository.INDEX_KEY, li["love_interest_id"])
        return li

    @staticmethod
    def get(redis, lid: str) -> Optional[Dict]:
        raw = redis.get(LoveInterestRepository._key(lid))
        return json.loads(raw) if raw else None

    @staticmethod
    def update(redis, lid: str, updates: dict) -> Optional[Dict]:
        key = LoveInterestRepository._key(lid)
        raw = redis.get(key)
        if not raw:
            return None
        current = json.loads(raw)

        # Never allow love_interest_id or story_id to change
        updates.pop("love_interest_id", None)
        updates.pop("story_id", None)

        current.update(updates)
        redis.set(key, json.dumps(current))
        return current

    @staticmethod
    def delete(redis, lid: str) -> bool:
        deleted = redis.delete(LoveInterestRepository._key(lid))
        redis.srem(LoveInterestRepository.INDEX_KEY, lid)
        return deleted > 0

    @staticmethod
    def list_by_story(redis, story_id: str) -> List[Dict]:
        ids = redis.smembers(LoveInterestRepository.INDEX_KEY) or []
        results = []
        for lid in ids:
            li = LoveInterestRepository.get(redis, lid)
            if li and li.get("story_id") == story_id:
                results.append(li)
        return results
