from typing import List
from pydantic import BaseModel

from models.video_node import VideoNode

class TimeLine(BaseModel):
    chapter_id: str
    timeline_id: str
    nodes : List[VideoNode]

class Chapter(BaseModel):
    chapter_id: str
    story_id: str
    title: str
    title_img: str
    transition_img: str
    trailer_video_url: str
    tags: List[str]
    description: str
    unlocked: bool
    timeline_id: str