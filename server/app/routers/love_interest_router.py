from typing import List
from fastapi import APIRouter, HTTPException, Request, status, Response
from loguru import logger
from anyio import to_thread

from app.data.love_interest_dto import CreateLoveInterestRequest, UpdateLoveInterestRequest, LoveInterestResponse
from app.services.love_interest_service import LoveInterestService

router = APIRouter(prefix="/stories/{story_id}/love-interests", tags=["Love Interests"])

def svc(request: Request):
    return LoveInterestService(request.app.state.redis)

@router.post("/", response_model=LoveInterestResponse, status_code=status.HTTP_201_CREATED)
async def create_love_interest(story_id: str, payload: CreateLoveInterestRequest, request: Request):
    try:
        return await to_thread.run_sync(svc(request).create_love_interest, story_id, payload)
    except ValueError as ve:
        logger.warning(f"Validation error creating love interest in story {story_id}: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception:
        logger.exception(f"Unexpected error creating love interest in story {story_id}")
        raise HTTPException(status_code=500, detail="Failed to create love interest")

@router.get("/", response_model=List[LoveInterestResponse])
async def list_love_interests(story_id: str, request: Request):
    try:
        return await to_thread.run_sync(svc(request).list_love_interests, story_id)
    except Exception:
        logger.exception(f"Error listing love interests for story {story_id}")
        raise HTTPException(status_code=500, detail="Failed to list love interests")

@router.put("/{love_interest_id}", response_model=LoveInterestResponse)
async def update_love_interest(story_id: str, love_interest_id: str, payload: UpdateLoveInterestRequest, request: Request):
    try:
        updated = await to_thread.run_sync(svc(request).update_love_interest, story_id, love_interest_id, payload)
        if not updated:
            raise HTTPException(status_code=404, detail="Love interest not found")
        return updated
    except Exception:
        logger.exception(f"Error updating love interest {love_interest_id} in story {story_id}")
        raise HTTPException(status_code=500, detail="Failed to update love interest")

@router.delete("/{love_interest_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_love_interest(story_id: str, love_interest_id: str, request: Request):
    try:
        ok = await to_thread.run_sync(svc(request).delete_love_interest, story_id, love_interest_id)
        if not ok:
            raise HTTPException(status_code=404, detail="Love interest not found")
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except Exception:
        logger.exception(f"Error deleting love interest {love_interest_id} in story {story_id}")
        raise HTTPException(status_code=500, detail="Failed to delete love interest")
