from typing import List, Optional
from pydantic import BaseModel, Field


class CreateChapterRequest(BaseModel):
    title: str = Field(..., description="Title of the chapter")
    description: str = Field(..., description="Short summary of the chapter")
    transition_img: Optional[str] = Field(None, description="Transition image for chapter")
    trailer_video_url: Optional[str] = Field(None, description="Trailer video URL for the chapter")
    tags: Optional[List[str]] = Field(default_factory=list, description="Tags associated with this chapter")


class UpdateChapterRequest(BaseModel):
    title: Optional[str] = Field(None, description="Updated chapter title")
    description: Optional[str] = Field(None, description="Updated chapter description")
    trailer_video_url: Optional[str] = Field(None, description="Updated trailer video URL")
    transition_img: Optional[str] = Field(None, description="Updated transition image")
    tags: Optional[List[str]] = Field(default_factory=list, description="Updated tags")
    timeline_id : Optional[str] = Field(None, description="Timeline ID")


class ChapterResponse(BaseModel):
    chapter_id: str = Field(..., description="Unique ID of the chapter")
    title: str = Field(..., description="Title of the chapter")
    description: str = Field(..., description="Chapter summary")
    transition_img: Optional[str] = Field(None, description="Transition image for chapter")
    trailer_video_url: Optional[str] = Field(None, description="Trailer video URL for the chapter")
    tags: Optional[List[str]] = Field(default_factory=list, description="Tags associated with this chapter")
    timeline_id : Optional[str] = Field(None, description="Timeline ID")

