from typing import List, Optional
from .story import Chapter
from .love_interest import LoveInterest
from pydantic import BaseModel


# --- STORY MODELS ---

class CreateStoryRequest(BaseModel):
    title: str                
    description: str          
    chapters: Optional[List[Chapter]] = []        
    love_interests: Optional[List[LoveInterest]] = []  


class UpdateStoryRequest(BaseModel):
    story_id: str             
    title: Optional[str] = None         
    description: Optional[str] = None   
    chapters: Optional[List[Chapter]] = None
    love_interests: Optional[List[LoveInterest]] = None


# --- LOVE INTEREST MODELS ---

class CreateLoveInterestRequest(BaseModel):
    story_id: str             
    name: str                 
    profile_img: Optional[str] = None
    unlock_node: Optional[str] = None
    about_me: Optional[str] = None
    interests: Optional[List[str]] = []


class UpdateLoveInterestRequest(BaseModel):
    id: str 
    name: Optional[str] = None
    story_id: Optional[str] = None
    profile_img: Optional[str] = None
    unlock_node: Optional[str] = None
    about_me: Optional[str] = None
    interests: Optional[List[str]] = None

# --- CHAPTER MODELS ---

class CreateChapterRequest(BaseModel):
    story_id: str
    title: str
    description: str
    transition_img: Optional[str] = None
    trailer_video_url: Optional[str] = None
    tags: Optional[List[str]] = []


class UpdateChapterRequest(BaseModel):
    chapter_id: str
    story_id: str
    title: Optional[str] = None
    description: Optional[str] = None
    transition_img: Optional[str] = None
    trailer_video_url: Optional[str] = None
    tags: Optional[List[str]] = []

class getTimelineRequest(BaseModel):
    story_id: str