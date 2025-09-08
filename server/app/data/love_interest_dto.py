from typing import List, Optional
from pydantic import BaseModel, Field

class CreateLoveInterestRequest(BaseModel):
    story_id: str = Field(..., description="The story this love interest belongs to")
    name: str = Field(..., description="Name of the love interest")
    profile_img: Optional[str] = Field(None, description="Profile image URL or path")
    unlock_node: Optional[str] = Field(None, description="Condition or node that unlocks this character")
    about_me: Optional[str] = Field(None, description="Short description about the love interest")
    interests: Optional[List[str]] = Field(default_factory=list, description="List of interests")


class UpdateLoveInterestRequest(BaseModel):
    name: Optional[str] = Field(None, description="Updated name")
    profile_img: Optional[str] = Field(None, description="Updated profile image URL or path")
    unlock_node: Optional[str] = Field(None, description="Updated unlock condition or node")
    about_me: Optional[str] = Field(None, description="Updated description")
    interests: Optional[List[str]] = Field(default=None, description="Updated list of interests")


class LoveInterestResponse(BaseModel):
    love_interest_id: str
    story_id: str
    name: str
    profile_img: Optional[str]
    unlock_node: Optional[str]
    about_me: Optional[str]
    interests: List[str]
