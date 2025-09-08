from pydantic import BaseModel
from typing import List


class LoveInterest(BaseModel):
    id: str
    name: str
    story_id : str
    profile_img: str
    unlock_node: str  
    about_me: str
    interests: List[str]