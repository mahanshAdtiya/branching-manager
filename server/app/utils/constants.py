from enum import Enum

class NodeType(str, Enum):
    WITHOUT = "WITHOUT"
    TIMED = "TIMED"
    UNTIMED = "UNTIMED"
    EXPLORATIVE = "EXPLORATIVE"


class RedisKeys:
    CHAPTER = "chapter"
    NODE = "node"
    EDGE = "edge"

class FIirebaseConfig:
    CREDENTIALS_JSON = "FIREBASE_CREDENTIALS_BASE64"

class RedisConfig:
    URL = "UPSTASH_REDIS_REST_URL"
    TOKEN = "UPSTASH_REDIS_REST_TOKEN"


class ErrorMessages:
    CHAPTER_NOT_FOUND = "Chapter not found"
    NODE_NOT_FOUND = "Node not found"
    INVALID_WITHOUT_NODE_CHOICES = "WITHOUT choice nodes cannot have choices."
    MISSING_DEFAULT_CHOICE = "WITHOUT choice nodes must have a defaultChoice."
    INVALID_EDGE_FOR_WITHOUT_NODE = "WITHOUT choice nodes can only connect using defaultChoice, not choices."


DEFAULT_CHOICE_TEXT = "Default Text"
