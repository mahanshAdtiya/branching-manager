from typing import List
from fastapi import APIRouter, HTTPException, Request, Response, status
from loguru import logger
from anyio import to_thread

from app.data.timeline_dto import (
    CreateTimelineRequest,
    UpdateTimelineRequest,
    TimelineResponse,
    VideoNodeRequest,
    VideoNodeResponse,
)
from app.services.timeline_service import TimelineService

router = APIRouter(prefix="/timeline", tags=["Timeline"])

def svc(request: Request) -> TimelineService:
    return TimelineService(request.app.state.redis)

# -----------------------------
# Timeline CRUD
# -----------------------------

@router.get("/{timeline_id}", response_model=TimelineResponse)
async def get_timeline(timeline_id: str, request: Request):
    """
    Get the timeline for a chapter, including nodes.
    """
    try:
        timeline = await to_thread.run_sync(svc(request).get_timeline, timeline_id)
        if not timeline:
            raise HTTPException(status_code=404, detail="Timeline not found")
        return timeline
    except HTTPException:
        raise
    except Exception:
        logger.exception(f"Error fetching timeline {timeline_id}")
        raise HTTPException(status_code=500, detail="Failed to fetch timeline")

@router.put("/{timeline_id}", response_model=TimelineResponse)
async def update_timeline(timeline_id: str, payload: UpdateTimelineRequest, request: Request):
    """
    Update timeline metadata.
    """
    try:
        updated = await to_thread.run_sync(svc(request).update_timeline, timeline_id, payload)
        if not updated:
            raise HTTPException(status_code=404, detail="Timeline not found")
        return updated
    except Exception:
        logger.exception(f"Error updating timeline {timeline_id}")
        raise HTTPException(status_code=500, detail="Failed to update timeline")