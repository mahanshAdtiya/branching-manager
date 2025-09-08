from typing import List
from fastapi import APIRouter, HTTPException, status, Request, Response
from loguru import logger
from anyio import to_thread

from app.data.story_dto import CreateStoryRequest, UpdateStoryRequest, StoryResponse, StoryDetailResponse
from app.services.story_service import StoryService

router = APIRouter(prefix="/stories", tags=["Stories"])

def svc(request: Request) -> StoryService:
    return StoryService(request.app.state.redis)

@router.post("/", response_model=StoryResponse, status_code=status.HTTP_201_CREATED)
async def create_story(payload: CreateStoryRequest, request: Request):
    try:
        return await to_thread.run_sync(svc(request).create_story, payload)
    except ValueError as ve:
        logger.warning(f"Validation error creating story: {ve}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception:
        logger.exception("Unexpected error creating story")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create story")

@router.get("/", response_model=List[StoryResponse])
async def list_stories(request: Request):
    try:
        return await to_thread.run_sync(svc(request).list_stories)
    except Exception:
        logger.exception("Error listing stories")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to list stories")

@router.get("/{story_id}", response_model=StoryDetailResponse)
async def get_story(story_id: str, request: Request):
    try:
        story = await to_thread.run_sync(svc(request).get_story_detail, story_id)
        if not story:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Story not found")
        return story
    except HTTPException:
        raise
    except Exception:
        logger.exception(f"Error fetching story {story_id}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to get story")

@router.put("/{story_id}", response_model=StoryResponse)
async def update_story(story_id: str, payload: UpdateStoryRequest, request: Request):
    try:
        updated = await to_thread.run_sync(svc(request).update_story, story_id, payload)
        if not updated:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Story not found")
        return updated
    except ValueError as ve:
        logger.warning(f"Validation error updating story {story_id}: {ve}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception:
        logger.exception(f"Error updating story {story_id}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to update story")

@router.delete("/{story_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_story(story_id: str, request: Request):
    try:
        ok = await to_thread.run_sync(svc(request).delete_story, story_id)
        if not ok:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Story not found")
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except HTTPException:
        raise
    except Exception:
        logger.exception(f"Error deleting story {story_id}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to delete story")
