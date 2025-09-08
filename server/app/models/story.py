from pydantic import BaseModel

from typing import List
from .love_interest import LoveInterest
from .chapter import Chapter

class Story(BaseModel):
    story_id: str
    title: str
    description: str
    chapters: List[Chapter] 
    love_interests: List[LoveInterest]