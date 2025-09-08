from fastapi import APIRouter, HTTPException, Request, Response, status
from loguru import logger
from anyio import to_thread

from app.data.timeline_dto import VideoNodeRequest, VideoNodeResponse
from app.services.node_service import NodeService

router = APIRouter(
    prefix="/timeline/{timeline_id}/nodes",
    tags=["Nodes"]
)

def svc(request: Request) -> NodeService:
    return NodeService(request.app.state.redis)

# -----------------------------
# Node CRUD
# -----------------------------
@router.post("", response_model=VideoNodeResponse, status_code=status.HTTP_201_CREATED)
async def add_node(timeline_id: str, payload: VideoNodeRequest, request: Request):
    try:
        return await to_thread.run_sync(svc(request).add_node, timeline_id, payload)
    except ValueError as ve:
        logger.warning(f"Validation error adding node in timeline {timeline_id}: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception:
        logger.exception(f"Error adding node in timeline {timeline_id}")
        raise HTTPException(status_code=500, detail="Failed to add node")

@router.put("/{node_id}", response_model=VideoNodeResponse)
async def update_node(timeline_id: str, node_id: str, payload: VideoNodeRequest, request: Request):
    try:
        updated = await to_thread.run_sync(svc(request).update_node, timeline_id, node_id, payload)
        if not updated:
            raise HTTPException(status_code=404, detail="Node not found")
        return updated
    except Exception:
        logger.exception(f"Error updating node {node_id} in timeline {timeline_id}")
        raise HTTPException(status_code=500, detail="Failed to update node")

@router.delete("/{node_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_node(timeline_id: str, node_id: str, request: Request):
    try:
        ok = await to_thread.run_sync(svc(request).delete_node, timeline_id, node_id)
        if not ok:
            raise HTTPException(status_code=404, detail="Node not found")
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except Exception:
        logger.exception(f"Error deleting node {node_id} in timeline {timeline_id}")
        raise HTTPException(status_code=500, detail="Failed to delete node")
