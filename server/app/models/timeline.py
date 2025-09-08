from pydantic import BaseModel
from typing import List
from models.video_node import VideoNode

class TimeLine(BaseModel):
    chapter_id: str
    timeline_id: str
    graph_id: str
    nodes : List[VideoNode]