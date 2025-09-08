from typing import Optional
from loguru import logger
from app.data.timeline_dto import VideoNodeRequest, VideoNodeResponse, TimelineResponse
from app.repositories.timeline_repository import TimelineRepository

class NodeService:
    def __init__(self, redis):
        self.redis = redis

    def add_node(self, timeline_id: str, payload: VideoNodeRequest) -> Optional[VideoNodeResponse]:
        timeline = TimelineRepository.get(self.redis, timeline_id)
        if not timeline:
            logger.warning("Timeline %s not found", timeline_id)
            return None

        # append node to timeline
        node = payload.model_dump()
        timeline["nodes"].append(node)

        TimelineRepository.update(self.redis, timeline_id, {"nodes": timeline["nodes"]})
        return VideoNodeResponse(**node)

    def update_node(self, timeline_id: str, node_id: str, payload: VideoNodeRequest) -> Optional[VideoNodeResponse]:
        timeline = TimelineRepository.get(self.redis, timeline_id)
        if not timeline:
            return None

        updated = None
        for idx, node in enumerate(timeline["nodes"]):
            if node["id"] == node_id:
                timeline["nodes"][idx] = payload.model_dump()
                updated = timeline["nodes"][idx]
                break

        if not updated:
            return None

        TimelineRepository.update(self.redis, timeline_id, {"nodes": timeline["nodes"]})
        return VideoNodeResponse(**updated)

    def delete_node(self, timeline_id: str, node_id: str) -> bool:
        timeline = TimelineRepository.get(self.redis, timeline_id)
        if not timeline:
            return False

        nodes_before = len(timeline["nodes"])
        timeline["nodes"] = [n for n in timeline["nodes"] if n["id"] != node_id]

        if len(timeline["nodes"]) == nodes_before:
            return False

        TimelineRepository.update(self.redis, timeline_id, {"nodes": timeline["nodes"]})
        return True
