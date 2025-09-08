from typing import List, Optional
from pydantic import BaseModel, Field, constr
from .love_interest_dto import LoveInterestResponse
from .chapter_dto import ChapterResponse

TITLE_MAX_LEN = 120
DESC_MAX_LEN = 2000

# ---------- Requests ----------
class CreateStoryRequest(BaseModel):
    title: constr(strip_whitespace=True, min_length=1, max_length=TITLE_MAX_LEN)
    description: Optional[constr(strip_whitespace=True, max_length=DESC_MAX_LEN)] = None


class UpdateStoryRequest(BaseModel):
    # story_id should be provided as a path param, not in body
    title: Optional[constr(strip_whitespace=True, min_length=1, max_length=TITLE_MAX_LEN)] = None
    description: Optional[constr(strip_whitespace=True, max_length=DESC_MAX_LEN)] = None


# ---------- Response ----------
class StoryResponse(BaseModel):
    story_id: str
    title: str
    description: Optional[str] = None
    chapters: List[str] = Field(default_factory=list)
    love_interests: List[str] = Field(default_factory=list)

    class Config:
        orm_mode = True

class StoryDetailResponse(BaseModel):
    story_id: str
    title: str
    description: Optional[str] = None
    chapters: List[ChapterResponse] = Field(default_factory=list)
    love_interests: List[LoveInterestResponse] = Field(default_factory=list)

    class Config:
        orm_mode = True