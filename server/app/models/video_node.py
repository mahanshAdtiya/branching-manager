from typing import List, Optional, Union, Dict, Any
from pydantic import BaseModel, Field
from enum import Enum


# -----------------------------
# Enum aligned with frontend NODE_TYPES
# -----------------------------
class NodeType(str, Enum):
    WITHOUT = "Without"
    TIMED = "Timed"
    UNTIMED = "Untimed"
    EXPLORATIVE = "Explorative"


class Loop(BaseModel):
    start: str
    end: str


class ChoicePosition(BaseModel):
    x_percent: str
    y_percent: str

class AffinityChanges(BaseModel):
    node: Optional[str] = None
    interests: Optional[Dict[str, Any]] = None 

class Choice(BaseModel):
    text: Optional[str] = None
    targetId: Optional[str] = None
    targetNodeText: Optional[str] = None
    transition_img: Optional[str] = None
    premium_choice: bool = False
    key_info: Optional[str] = None
    position: Optional[ChoicePosition] = None
    affinity_changes: Optional[AffinityChanges] = None


class DefaultChoice(BaseModel):
    targetId: str
    targetNodeText: str
    transition_img: Optional[str] = None
    affinity_changes: Optional[AffinityChanges] = None


# -----------------------------
# Base Node
# -----------------------------
class BaseNode(BaseModel):
    id: str
    videoId: str
    hls_manifest_url: str
    dash_manifest_url: str
    transition_img: Optional[str] = None
    video_link: Optional[str] = None
    incoming_nodes: List[str] = Field(default_factory=list)
    isStart: Optional[bool] = False
    isEnd: Optional[bool] = False


# -----------------------------
# Node Variants
# -----------------------------
class WithoutChoiceNode(BaseNode):
    type: NodeType = NodeType.WITHOUT
    defaultChoice: DefaultChoice


class TimedChoicesNode(BaseNode):
    type: NodeType = NodeType.TIMED
    choices_appear_at: str
    choice_timer_duration: str
    choices: List[Choice]
    defaultChoice: DefaultChoice


class UntimedChoicesNode(BaseNode):
    type: NodeType = NodeType.UNTIMED
    choices_appear_at: str
    loop: Loop
    choices: List[Choice]


class ExplorativeChoicesNode(BaseNode):
    type: NodeType = NodeType.EXPLORATIVE
    choices_appear_at: str
    loop: Loop
    choices: List[Choice]
    key_info: str


# -----------------------------
# Union
# -----------------------------
VideoNode = Union[WithoutChoiceNode, TimedChoicesNode, UntimedChoicesNode, ExplorativeChoicesNode]
