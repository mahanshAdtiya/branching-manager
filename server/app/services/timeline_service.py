import uuid
from typing import Optional
from loguru import logger

from app.data.timeline_dto import (
    CreateTimelineRequest,
    UpdateTimelineRequest,
    TimelineResponse,
    VideoNodeResponse,
)
from app.repositories.timeline_repository import TimelineRepository
from app.repositories.chapter_repository import ChapterRepository
from app.repositories.graph_repository import GraphRepository

class TimelineService:
    def __init__(self, redis):
        self.redis = redis

    def create_timeline(self, chapter_id: str, payload: CreateTimelineRequest) -> Optional[TimelineResponse]:
        chapter = ChapterRepository.get(self.redis, chapter_id)
        if not chapter:
            logger.warning("Chapter %s not found, cannot create timeline", chapter_id)
            return None

        # generate timeline_id if missing
        timeline_id = str(uuid.uuid4())
        timeline = {
            "timeline_id": timeline_id,
            "chapter_id": chapter_id,
            "nodes": {n.id: n.model_dump() for n in payload.nodes},
        }

        # create an empty/default graph right away
        graph_id = str(uuid.uuid4())
        graph = {
            "graph_id": graph_id,
            "timeline_id": timeline_id,
            "graph": {},  # start empty, can update later
        }
        GraphRepository.insert(self.redis, graph)

        # attach graph_id to timeline
        timeline["graph_id"] = graph_id
        TimelineRepository.insert(self.redis, timeline)

        # link timeline_id to chapter
        chapter["timeline_id"] = timeline_id
        ChapterRepository.update(self.redis, chapter_id, chapter)

        return TimelineResponse(
            timeline_id=timeline_id,
            chapter_id=chapter_id,
            nodes={k: VideoNodeResponse(**v) for k, v in timeline["nodes"].items()},
            graph_id=graph_id,
        )

    def update_timeline(self, timeline_id: str, payload: UpdateTimelineRequest) -> Optional[TimelineResponse]:
        timeline = TimelineRepository.get(self.redis, timeline_id)
        if not timeline:
            return None

        updates = {}

        if payload.nodes is not None:  # <-- allow empty case too
            updates["nodes"] = [n.model_dump() for n in payload.nodes.values()]


        # Apply updates to timeline
        updated = TimelineRepository.update(self.redis, timeline_id, updates)

        # Handle graph updates in same request
        if payload.graph:
            if not updated.get("graph_id"):
                graph_id = str(uuid.uuid4())
                GraphRepository.insert(self.redis, {
                    "graph_id": graph_id,
                    "timeline_id": timeline_id,
                    "graph": payload.graph,
                })
                updated["graph_id"] = graph_id
                TimelineRepository.update(self.redis, timeline_id, {"graph_id": graph_id})
            else:
                graph_id = updated["graph_id"]
                GraphRepository.update(self.redis, graph_id, {"graph": payload.graph})
        
        
        return TimelineResponse(
            timeline_id=updated["timeline_id"],
            chapter_id=updated["chapter_id"],
            nodes={n["id"]: VideoNodeResponse(**n) for n in updated.get("nodes", [])},
            graph_id=updated.get("graph_id"),
        )

    def delete_timeline(self, timeline_id: str) -> bool:
        timeline = TimelineRepository.get(self.redis, timeline_id)
        if not timeline:
            return False

        # Delete graph instance if it exists
        graph_id = timeline.get("graph_id")
        if graph_id:
            try:
                GraphRepository.delete(self.redis, graph_id)
            except Exception as e:
                logger.error(f"Failed to delete graph {graph_id} for timeline {timeline_id}: {e}")

        # Delete the timeline itself
        TimelineRepository.delete(self.redis, timeline_id)
        return True

    def get_timeline(self, timeline_id: str) -> Optional[TimelineResponse]:
        timeline = TimelineRepository.get(self.redis, timeline_id)
        if not timeline:
            return None

        # hydrate nodes
        nodes = {n["id"]: VideoNodeResponse(**n) for n in timeline.get("nodes", [])}

        # hydrate graph if graph_id exists
        graph = None
        if timeline.get("graph_id"):
            graph_doc = GraphRepository.get(self.redis, timeline["graph_id"])
            if graph_doc:
                graph = graph_doc.get("graph")

        return TimelineResponse(
            timeline_id=timeline["timeline_id"],
            chapter_id=timeline["chapter_id"],
            nodes=nodes,
            graph_id=timeline.get("graph_id"),
            graph=graph,  
        )

