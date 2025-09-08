import uuid
from typing import Optional
from app.data.timeline_dto import VideoNodeRequest

class NodeRepository:
    @staticmethod
    def insert(redis, timeline_id: str, payload: VideoNodeRequest) -> dict:
        node_id = str(uuid.uuid4())
        node = { "node_id": node_id, **payload.model_dump() }

        key = f"timeline:{timeline_id}:nodes"
        redis.hset(key, node_id, str(node))
        return node

    @staticmethod
    def update(redis, story_id: str, chapter_id: str, timeline_id: str, node_id: str, payload: VideoNodeRequest) -> Optional[dict]:
        key = f"timeline:{timeline_id}:nodes"
        if not redis.hexists(key, node_id):
            return None
        node = { "node_id": node_id, **payload.model_dump() }
        redis.hset(key, node_id, str(node))
        return node

    @staticmethod
    def delete(redis, story_id: str, chapter_id: str, timeline_id: str, node_id: str) -> bool:
        key = f"timeline:{timeline_id}:nodes"
        return redis.hdel(key, node_id) > 0
