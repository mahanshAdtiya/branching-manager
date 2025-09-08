from fastapi import APIRouter, HTTPException, Request, Response, status
from loguru import logger
from typing import List
from anyio import to_thread

from app.data.chapter_dto import CreateChapterRequest, UpdateChapterRequest, ChapterResponse
from app.services.chapter_service import ChapterService

router = APIRouter(prefix="/stories/{story_id}/chapters", tags=["Chapters"])

def svc(request: Request):
    return ChapterService(request.app.state.redis)

@router.post("/", response_model=ChapterResponse, status_code=status.HTTP_201_CREATED)
async def create_chapter(story_id: str, payload: CreateChapterRequest, request: Request):
    try:
        return await to_thread.run_sync(svc(request).create_chapter, story_id, payload)
    except Exception:
        logger.exception("Error creating chapter for story %s", story_id)
        raise HTTPException(status_code=500, detail="Failed to create chapter")

@router.get("/", response_model=List[ChapterResponse])
async def list_chapters(story_id: str, request: Request):
    try:
        return await to_thread.run_sync(svc(request).list_chapters, story_id)
    except Exception:
        logger.exception("Error listing chapters for story %s", story_id)
        raise HTTPException(status_code=500, detail="Failed to list chapters")

@router.put("/{chapter_id}", response_model=ChapterResponse)
async def update_chapter(chapter_id: str, payload: UpdateChapterRequest, request: Request):
    try:
        updated = await to_thread.run_sync(svc(request).update_chapter, chapter_id, payload)
        if not updated:
            raise HTTPException(status_code=404, detail="Chapter not found")
        return updated
    except Exception:
        logger.exception("Error updating chapter %s", chapter_id)
        raise HTTPException(status_code=500, detail="Failed to update chapter")

@router.delete("/{chapter_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_chapter(story_id: str, chapter_id: str, request: Request):
    try:
        ok = await to_thread.run_sync(svc(request).delete_chapter, story_id, chapter_id)
        if not ok:
            raise HTTPException(status_code=404, detail="Chapter not found")
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except Exception:
        logger.exception("Error deleting chapter %s", chapter_id)
        raise HTTPException(status_code=500, detail="Failed to delete chapter")
