from typing import Dict, Optional, List, Any
from pydantic import BaseModel, Field
from app.models.video_node import NodeType, Choice, DefaultChoice, Loop


class VideoNodeRequest(BaseModel):
    id: str
    type: NodeType
    videoId: str
    hls_manifest_url: str
    dash_manifest_url: str
    video_link: Optional[str] = None
    transition_img: Optional[str] = None
    incoming_nodes: list[str] = Field(default_factory=list)
    choices_appear_at: Optional[int] = None
    choice_timer_duration: Optional[int] = None
    choices: Optional[list[Choice]] = None
    defaultChoice: Optional[DefaultChoice] = None
    loop: Optional[Loop] = None
    isStart: Optional[bool] = False
    isEnd: Optional[bool] = False
    key_info: Optional[str] = None


    class Config:
        allow_population_by_field_name = True
        extra = "ignore"


class VideoNodeResponse(VideoNodeRequest):
    """Response model for nodes."""
    pass

# -----------------------------
# Timeline DTOs
# -----------------------------
class CreateTimelineRequest(BaseModel):
    # dict keyed by node.id
    nodes: List[VideoNodeRequest] = Field(default_factory=list)


class UpdateTimelineRequest(BaseModel):
    nodes: Optional[Dict[str, VideoNodeRequest]] = None
    graph: Optional[Dict[str, Any]] = None 

class TimelineResponse(BaseModel):
    timeline_id: str
    chapter_id: str
    nodes: Dict[str, VideoNodeResponse]
    graph_id: Optional[str] = None
    graph: Optional[dict] = None 
